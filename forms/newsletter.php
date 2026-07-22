<?php
// Simple, secure newsletter subscription handler
header('Content-Type: application/json; charset=utf-8');

$email = trim($_POST['email'] ?? '');
if (!$email) { echo json_encode(['success'=>false,'message'=>'Missing email']); exit; }
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { echo json_encode(['success'=>false,'message'=>'Invalid email']); exit; }

// Prevent header injection / newline chars
if (preg_match('/[\r\n]/', $email)) { echo json_encode(['success'=>false,'message'=>'Invalid input']); exit; }

// rate limiting per IP (reuse same scheme)
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = sys_get_temp_dir() . '/mentor_form_rates.json';
$now = time();
$limit_hour = 30; // newsletter can be higher

if (($fh = @fopen($rateFile, 'c+')) !== false) {
  flock($fh, LOCK_EX);
  $raw = stream_get_contents($fh);
  $rates = $raw ? (json_decode($raw, true) ?? []) : [];
  $ipdata = $rates[$ip] ?? ['times'=>[]];
  $ipdata['times'] = array_filter($ipdata['times'], function($t) use($now){return $t > $now - 86400;});
  $count_hour = count(array_filter($ipdata['times'], function($t) use($now){return $t > $now - 3600;}));
  if ($count_hour >= $limit_hour) { flock($fh, LOCK_UN); fclose($fh); echo json_encode(['success'=>false,'message'=>'Too many requests']); exit; }
  $ipdata['times'][] = $now;
  $rates[$ip] = $ipdata;
  ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($rates)); fflush($fh); flock($fh, LOCK_UN); fclose($fh);
}

// Append to subscribers file (safe append with lock)
$subFile = __DIR__ . '/subscribers.csv';
$entry = [$email, date('c'), $ip];
$found = false;
if (!file_exists($subFile)) { touch($subFile); }
if (($fh = fopen($subFile, 'c+')) !== false) {
  flock($fh, LOCK_EX);
  rewind($fh);
  while (($line = fgetcsv($fh)) !== false) {
    if (strcasecmp(trim($line[0] ?? ''), $email) === 0) { $found = true; break; }
  }
  if (!$found) {
    fputcsv($fh, $entry);
  }
  flock($fh, LOCK_UN);
  fclose($fh);
}

echo json_encode(['success'=>true,'message'=> $found ? 'Already subscribed' : 'Subscribed']);
?>
