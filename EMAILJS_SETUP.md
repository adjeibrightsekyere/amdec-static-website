# EmailJS Setup Guide - Contact & Newsletter Forms

This website now uses **EmailJS** for handling contact forms and newsletter subscriptions. EmailJS is a free service that sends emails directly from your browser without requiring a backend server.

## 🚀 Quick Setup (5 minutes)

### Step 1: Sign Up for EmailJS
1. Go to [emailjs.com](https://www.emailjs.com/)
2. Click "Sign Up Free"
3. Create an account (you can use email, Google, or GitHub)
4. Verify your email address

### Step 2: Add Your Email Service
1. In EmailJS dashboard, go to **Email Services** (left sidebar)
2. Click **Add Service**
3. Choose your email provider:
   - **Gmail** (recommended for simplicity)
   - Outlook, Yahoo, SendGrid, etc.
4. Follow the instructions for your chosen provider
5. **Note your Service ID** (looks like: `service_abc123xyz`)

### Step 3: Create Email Templates
EmailJS requires email templates to know how to format emails. Create two templates:

#### Template 1: Contact Form Emails

1. Go to **Email Templates** in EmailJS dashboard
2. Click **Create New Template**
3. Fill in:
   - **Template Name:** `Contact Form` (or `template_contact`)
   - **Service:** Select your email service
   - **Add Template**

4. In the template editor, set:
   - **To Email:** `amdecmontesso@gmail.com` (or your email)
   - **From Email:** `{{from_email}}`
   - **From Name:** `{{from_name}}`
   - **Subject:** `New Contact Message: {{subject}}`

5. **Email Content** (HTML body):
```html
<h2>New Contact Message</h2>
<p><strong>From:</strong> {{from_name}} ({{from_email}})</p>
<p><strong>Subject:</strong> {{subject}}</p>
<hr>
<p><strong>Message:</strong></p>
<p>{{message}}</p>
```

6. Click **Save**
7. **Note your Template ID** (looks like: `template_abc123xyz`)

#### Template 2: Newsletter Emails

1. Create another template with:
   - **Template Name:** `Newsletter Subscription` (or `template_newsletter`)
   - **To Email:** `amdecmontesso@gmail.com`
   - **From Email:** `{{subscriber_email}}`
   - **From Name:** `Website Subscriber`
   - **Subject:** `New Newsletter Subscription`

2. **Email Content:**
```html
<h2>New Newsletter Subscription</h2>
<p>A new subscriber has joined your newsletter.</p>
<p><strong>Email:</strong> {{subscriber_email}}</p>
```

3. Click **Save**
4. **Note your Template ID**

### Step 4: Get Your Public Key
1. In EmailJS dashboard, go to **Account** (left sidebar)
2. Click **API Keys**
3. Find your **Public Key** (starts with `public_`)
4. Copy it

### Step 5: Configure the Website
1. Open [assets/js/main.js](assets/js/main.js)
2. Find these lines at the top (around line 10-15):

```javascript
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY_HERE';
const EMAILJS_SERVICE_ID = 'service_amdec';
const EMAILJS_TEMPLATE_ID = 'template_contact';
const EMAILJS_NEWSLETTER_TEMPLATE_ID = 'template_newsletter';
```

3. Replace with your actual values:
   - `EMAILJS_PUBLIC_KEY` → Your Public Key from Step 4
   - `EMAILJS_SERVICE_ID` → Your Service ID from Step 2
   - `EMAILJS_TEMPLATE_ID` → Your contact template ID
   - `EMAILJS_NEWSLETTER_TEMPLATE_ID` → Your newsletter template ID
   - `CONTACT_EMAIL` → Your email address

**Example:**
```javascript
const EMAILJS_PUBLIC_KEY = 'public_a1b2c3d4e5f6g7h8';
const EMAILJS_SERVICE_ID = 'service_gmail123';
const EMAILJS_TEMPLATE_ID = 'template_contact789';
const EMAILJS_NEWSLETTER_TEMPLATE_ID = 'template_newsletter456';
const CONTACT_EMAIL = 'amdecmontesso@gmail.com';
```

## ✅ Testing

1. Open your website in a browser
2. Fill out the contact form on [contact.html](contact.html)
3. Click "Send Message"
4. You should receive the email within seconds
5. Check the "Sent" message appears on the form

## 📋 Summary of Changes

### What Changed:
- ✅ Removed dependency on PHP backend
- ✅ Forms now work entirely in the browser
- ✅ Instant email delivery
- ✅ No server configuration needed
- ✅ Works with any email provider (Gmail, Outlook, etc.)

### Email Forms Updated:
- Contact form (contact.html)
- Newsletter form (all pages - footer)

### Technical Details:
- **Library:** EmailJS v3 (CDN hosted)
- **Forms Detected:** All `form.php-email-form` elements
- **Security:** Public Key only (no credentials exposed)
- **Rate Limit:** Free tier: 200 emails/day

## 🆘 Troubleshooting

### "EmailJS not configured" message in browser console
- Make sure you replaced all placeholder values in main.js
- Verify your Public Key is correct

### Emails not being sent
- Check that your email service is properly connected in EmailJS
- Verify template IDs match exactly
- Check EmailJS dashboard for any error logs

### "Invalid Service ID"
- Make sure the Service ID matches exactly what's in EmailJS
- No extra spaces or characters

### "FAILED_TO_ACCESS_GMAIL"
- If using Gmail, you may need to use an App Password instead of your regular password
- See EmailJS Gmail setup guide: https://www.emailjs.com/docs/tutorial/adding-email-service/

## 📞 Support

- **EmailJS Documentation:** https://www.emailjs.com/docs/
- **EmailJS Support:** support@emailjs.com

## 🔐 Security Notes

- Your Public Key is safe to expose (it's meant to be public)
- No sensitive credentials are stored in the frontend
- EmailJS handles all security
- Each email can only be sent to addresses configured in your EmailJS account

---

**Ready to go live?** Your contact forms are now live and ready to receive messages!
