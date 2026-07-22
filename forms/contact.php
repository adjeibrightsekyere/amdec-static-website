<?php
// Hardened contact form handler
header('Content-Type: application/json; charset=utf-8');

// Configuration
$TO = 'amdecmontesso@gmail.com';
$MAX_MESSAGE_LENGTH = 2000; // limit message size

// Helpers
function respond($ok, $msg) {
  echo json_encode(['success' => $ok, 'message' => $msg]);
  exit;
}

function sanitize_text($s, $maxlen=500) {
  $s = trim($s);
  $s = strip_tags($s);
  if (strlen($s) > $maxlen) $s = substr($s,0,$maxlen);
  return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
}

// Basic anti-spam: honeypot field (should be empty)
if (!empty($_POST['website'] ?? '')) {
  // silently drop
  respond(false, 'Spam detected');
}

// Validate required fields
$name = $_POST['name'] ?? '';
$email = $_POST['email'] ?? '';
$subject = $_POST['subject'] ?? 'Website contact';
$message = $_POST['message'] ?? '';

if (!$name || !$email || !$message) {
  respond(false, 'Missing required fields');
}

// Validate email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  respond(false, 'Invalid email address');
}

// Prevent header injection
foreach ([$name, $email, $subject] as $v) {
  if (preg_match('/[\r\n]/', $v)) respond(false, 'Invalid input');
}

// Rate limiting per IP (file-based, simple)
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = sys_get_temp_dir() . '/mentor_form_rates.json';
$now = time();
$limit_hour = 10; // max submissions per hour per IP
$limit_day = 100; // per day

// read & update with flock
$rates = [];
if (($fh = @fopen($rateFile, 'c+')) !== false) {
  flock($fh, LOCK_EX);
  $raw = stream_get_contents($fh);
  if ($raw) $rates = json_decode($raw, true) ?? [];
  $ipdata = $rates[$ip] ?? ['times'=>[]];
  // purge old
  $ipdata['times'] = array_filter($ipdata['times'], function($t) use($now){return $t > $now - 86400;});
  $count_hour = count(array_filter($ipdata['times'], function($t) use($now){return $t > $now - 3600;}));
  $count_day = count($ipdata['times']);
  if ($count_hour >= $limit_hour || $count_day >= $limit_day) {
    flock($fh, LOCK_UN);
    fclose($fh);
    respond(false, 'Too many requests; try again later');
  }
  $ipdata['times'][] = $now;
  $rates[$ip] = $ipdata;
  ftruncate($fh, 0);
  rewind($fh);
  fwrite($fh, json_encode($rates));
  fflush($fh);
  flock($fh, LOCK_UN);
  fclose($fh);
} else {
  // cannot enforce rate limiting, continue but log
}

// sanitize inputs
$sname = sanitize_text($name, 200);
$ssubject = sanitize_text($subject, 200);
$smessage = trim($message);
if (strlen($smessage) > $MAX_MESSAGE_LENGTH) $smessage = substr($smessage,0,$MAX_MESSAGE_LENGTH);

// Build email safely
$site = $_SERVER['SERVER_NAME'] ?? 'website';
$from = 'noreply@' . preg_replace('/[^a-z0-9.\-]/i', '', $site);
$subject_line = "Contact form: $ssubject";
$body = "Name: $sname\nEmail: $email\nIP: $ip\n\nMessage:\n" . strip_tags($smessage);

$headers = [];
$headers[] = 'From: ' . $from;
$headers[] = 'Reply-To: ' . $email;
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-Type: text/plain; charset=UTF-8';

$ok = @mail($TO, $subject_line, $body, implode("\r\n", $headers));
if ($ok) {
  respond(true, 'Message sent');
} else {
  respond(false, 'Failed to send message');
}
?>
