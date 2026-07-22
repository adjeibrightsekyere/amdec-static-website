# HTTPS & SSL/TLS Setup Guide

This guide covers setting up HTTPS for your AMDEC Montessori website using Let's Encrypt (free) and enabling HTTP→HTTPS redirection.

## Prerequisites

- Domain name pointing to your server
- SSH/Terminal access to your hosting server
- Server running Apache or nginx
- PHP 7.4+ installed

## Step 1: Obtain a Free SSL Certificate (Let's Encrypt)

### Option A: Using Certbot (Recommended - Works on Most Hosts)

**On your server terminal:**

```bash
# Install Certbot (Ubuntu/Debian)
sudo apt update
sudo apt install certbot python3-certbot-apache python3-certbot-nginx

# Or on CentOS/RHEL:
sudo yum install certbot python3-certbot-apache python3-certbot-nginx
```

**For Apache:**
```bash
sudo certbot --apache -d yourdomain.com -d www.yourdomain.com
```

**For nginx:**
```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

**For manual HTTP challenge (works anywhere):**
```bash
sudo certbot certonly --webroot -w /path/to/your/website -d yourdomain.com -d www.yourdomain.com
```

Replace `/path/to/your/website` with your actual web root (e.g., `/home/user/public_html` or `/var/www/html`).

### Option B: Using Your Hosting Control Panel

If your host provides cPanel, Plesk, or similar:
1. Log in to your control panel
2. Find "AutoSSL" or "SSL/TLS Certificates"
3. Select "Let's Encrypt" and add your domain
4. Auto-install to your domain

## Step 2: Enable HTTP→HTTPS Redirect

The `.htaccess` file in your root directory already contains HSTS headers. Ensure it also has the redirect:

**Already in place in your `.htaccess`:**
```apache
# HSTS forces HTTPS on returning visitors
Header always set Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"
```

**Add explicit HTTP→HTTPS redirect if needed:**

Add this **before** your existing rules in `.htaccess`:

```apache
# Force HTTPS
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{HTTPS} off
  RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</IfModule>
```

## Step 3: Set Up Auto-Renewal

Let's Encrypt certificates expire after 90 days. Set up automatic renewal:

```bash
# Test renewal (dry-run, doesn't actually renew)
sudo certbot renew --dry-run

# Enable auto-renewal cron job (runs twice daily)
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer

# Or manually add to crontab:
# sudo crontab -e
# Add: 0 0,12 * * * certbot renew --quiet
```

## Step 4: Verify HTTPS is Working

1. Visit `https://yourdomain.com` in your browser
2. Check for a green lock icon
3. Verify redirect: Visit `http://yourdomain.com` → should redirect to `https://`
4. Test security headers: Use [securityheaders.com](https://securityheaders.com)

## Common Server Configurations

### Apache (with mod_ssl and mod_rewrite enabled)

Your current `.htaccess` works. Ensure Apache modules are enabled:

```bash
sudo a2enmod ssl
sudo a2enmod rewrite
sudo a2enmod headers
sudo systemctl restart apache2
```

### nginx

Create/update your server block in `/etc/nginx/sites-available/yourdomain.com`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    client_body_timeout 256s;
    client_header_timeout 256s;
    gzip on;
    gzip_types text/html text/plain text/xml text/css application/json application/javascript;

    # SSL certificate paths (from Certbot)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Modern SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security headers
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    root /var/www/yourdomain.com;
    index index.html index.php;

    location ~ \.php$ {
        fastcgi_pass unix:/run/php-fpm.sock;
        fastcgi_index index.php;
        include fastcgi_params;
    }

    location ~ /\.ht {
        deny all;
    }
}
```

Enable and test:
```bash
sudo ln -s /etc/nginx/sites-available/yourdomain.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## Troubleshooting

### "Certificate not found" error
- Ensure domain DNS is pointing to your server before running Certbot
- Wait 10-15 mins for DNS propagation

### "Too many requests" (rate limit)
- Let's Encrypt has rate limits. Wait a few hours before retrying
- Use `--test-mode` to debug without hitting real limits

### Mixed content warning (HTTPS page loads HTTP resources)
- Already fixed in your setup. All CSS/JS paths are relative, so HTTPS will serve HTTPS resources

### Certificate renewal fails
```bash
# Check renewal status
sudo certbot status
# View logs
sudo journalctl -u certbot.timer -n 50
```

## Recommended: Submit to HSTS Preload List

Once HTTPS is working, optionally add your domain to the HSTS preload list for all browsers:

1. Visit [hstspreload.org](https://hstspreload.org)
2. Enter your domain
3. Verify requirements met
4. Submit for preload

This ensures even first-time visitors use HTTPS.

## Next Steps

- [ ] Install certificate using Certbot
- [ ] Test HTTPS access
- [ ] Verify HTTP→HTTPS redirect
- [ ] Enable auto-renewal
- [ ] Submit to HSTS preload (optional)
- [ ] Monitor renewal logs for 90 days

---

**Need help?**
- SSL Test: https://www.ssllabs.com/ssltest/
- Let's Encrypt Docs: https://letsencrypt.org/docs/
- ACME Client Guide: https://letsencrypt.org/docs/client-options/
