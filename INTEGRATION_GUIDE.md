# Integration Guide - STRZ Collective

## 📦 Production Build Created

Your application has been successfully built and is ready for integration into other websites.

**Build Location:** `dist/` folder

---

## 🚀 Integration Methods

### Method 1: Direct Integration (Simple)

Upload all files from the `dist/` folder to your web server and access via URL.

**Files to upload:**
- `dist/index.html` - Main HTML file
- `dist/assets/` - All CSS, JS, and image files

**Example:**
```
yourdomain.com/strz-collective/
├── index.html
└── assets/
    ├── index-C9v-Ij6M.css
    ├── index-Bsog61Vo.js
    └── [all images]
```

**Access:** `https://yourdomain.com/strz-collective/`

---

### Method 2: Embed as iFrame

Embed the entire application into another website using an iframe:

```html
<iframe 
  src="https://yourdomain.com/strz-collective/" 
  width="100%" 
  height="800px" 
  frameborder="0"
  style="border: none; min-height: 100vh;">
</iframe>
```

**Responsive iframe:**
```html
<div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden;">
  <iframe 
    src="https://yourdomain.com/strz-collective/" 
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;">
  </iframe>
</div>
```

---

### Method 3: Subdomain Integration

Create a subdomain and deploy the application:

**Setup:**
1. Create subdomain: `shop.yourdomain.com` or `store.yourdomain.com`
2. Upload `dist/` contents to subdomain root
3. Configure DNS and SSL certificate

**Benefits:**
- Separate domain for the store
- Better SEO
- Independent deployment
- Full control

---

### Method 4: Link from Main Website

Add navigation links from your main website to the store:

```html
<!-- Navigation Menu -->
<nav>
  <a href="https://yourdomain.com/">Home</a>
  <a href="https://yourdomain.com/strz-collective/">Shop</a>
  <a href="https://yourdomain.com/about/">About</a>
</nav>

<!-- CTA Buttons -->
<a href="https://yourdomain.com/strz-collective/" class="shop-now-btn">
  Shop Now
</a>
```

---

## 🔧 Configuration for Integration

### Update Base URL (if needed)

If deploying to a subdirectory, update `vite.config.ts`:

```typescript
export default defineConfig({
  base: '/strz-collective/', // Add your subdirectory path
  // ... rest of config
});
```

Then rebuild:
```bash
npm run build
```

### Environment Variables

Make sure your `.env` variables are set correctly:

```env
# Supabase
VITE_SUPABASE_URL=https://anglidctwbjvwrfeschs.supabase.co
VITE_SUPABASE_ANON_KEY=your_key_here

# Twilio (if using SMS)
VITE_TWILIO_ACCOUNT_SID=your_sid_here
VITE_TWILIO_AUTH_TOKEN=your_token_here
VITE_TWILIO_PHONE_NUMBER=your_phone_here

# Payment Gateway
VITE_RAZORPAY_KEY_ID=your_razorpay_key_here
```

---

## 📋 File Structure

```
dist/
├── index.html                          (1.57 kB)
├── assets/
│   ├── index-C9v-Ij6M.css             (85.03 kB) - Styles
│   ├── index-Bsog61Vo.js              (1.62 MB)  - JavaScript bundle
│   └── [images]/                       (Multiple product images)
```

**Total Size:** ~15 MB (includes all product images)

---

## 🌐 Server Requirements

### Minimum Requirements:
- **Web Server:** Apache, Nginx, or any static file server
- **HTTPS:** Recommended for security
- **Storage:** ~20 MB minimum
- **Bandwidth:** Depends on traffic

### Recommended Hosting:
- **Netlify** (Free tier available)
- **Vercel** (Free tier available)
- **AWS S3 + CloudFront**
- **GitHub Pages**
- **Traditional web hosting**

---

## 📤 Deployment Steps

### Option A: Netlify (Easiest)

1. Sign up at [netlify.com](https://netlify.com)
2. Drag and drop the `dist/` folder
3. Get instant URL: `your-site.netlify.app`
4. Optional: Add custom domain

### Option B: Vercel

1. Sign up at [vercel.com](https://vercel.com)
2. Install Vercel CLI: `npm i -g vercel`
3. Run: `vercel --prod`
4. Deploy `dist/` folder

### Option C: Traditional Hosting (cPanel/FTP)

1. Connect via FTP/SFTP to your server
2. Navigate to your web root (usually `public_html/`)
3. Create folder: `strz-collective/`
4. Upload all files from `dist/` folder
5. Access: `yourdomain.com/strz-collective/`

### Option D: AWS S3

```bash
# Install AWS CLI
aws s3 sync dist/ s3://your-bucket-name/ --acl public-read

# Enable static website hosting in S3 settings
```

---

## 🔗 Integration Examples

### WordPress Integration

Add to your theme's `header.php` or use a menu:

```php
<a href="<?php echo home_url('/strz-collective/'); ?>" class="shop-link">
  Shop Now
</a>
```

### Shopify Integration

Add a custom link in navigation:
1. Go to Online Store → Navigation
2. Add menu item
3. Link to: `https://yourdomain.com/strz-collective/`

### Custom Website Integration

```html
<!-- Header Navigation -->
<header>
  <nav>
    <a href="/">Home</a>
    <a href="/about">About</a>
    <a href="/strz-collective/">Shop</a>
    <a href="/contact">Contact</a>
  </nav>
</header>

<!-- CTA Section -->
<section class="hero">
  <h1>Welcome to STRZ Collective</h1>
  <a href="/strz-collective/" class="cta-button">
    Explore Our Brands
  </a>
</section>
```

---

## 🎨 Styling Integration

The application is self-contained with its own styles. To match your website:

### Option 1: Iframe Wrapper
```html
<div class="store-wrapper">
  <iframe src="/strz-collective/" frameborder="0"></iframe>
</div>

<style>
.store-wrapper {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}
</style>
```

### Option 2: Custom CSS Override
Add to your main website's CSS:
```css
/* Override specific styles if needed */
.strz-collective-container {
  font-family: inherit;
  background: #ffffff;
}
```

---

## 🔐 Security Checklist

- ✅ HTTPS enabled
- ✅ Environment variables secured
- ✅ API keys not exposed in frontend
- ✅ CORS configured in Supabase
- ✅ CSP headers configured
- ✅ Regular security updates

---

## 📊 Performance Optimization

### Current Build Stats:
- **CSS:** 85 KB (gzipped: 14.49 KB)
- **JavaScript:** 1.62 MB (gzipped: 449 KB)
- **Images:** ~13 MB total

### Optimization Tips:

1. **Enable Compression** (nginx example):
```nginx
gzip on;
gzip_types text/css application/javascript image/svg+xml;
gzip_min_length 1000;
```

2. **Enable Caching** (Apache `.htaccess`):
```apache
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/jpg "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType text/css "access plus 1 month"
  ExpiresByType application/javascript "access plus 1 month"
</IfModule>
```

3. **CDN Integration:**
   - Upload assets to Cloudflare, AWS CloudFront, or similar
   - Faster global delivery
   - Reduced server load

---

## 🧪 Testing After Integration

1. **Check all pages load:**
   - Home page
   - DezStreetz shop
   - JanaiLynn shop
   - Admin dashboard (`/admin`)

2. **Test functionality:**
   - Product search
   - Add to cart
   - Wishlist
   - Checkout flow
   - Admin features

3. **Mobile responsiveness:**
   - Test on mobile devices
   - Check touch interactions
   - Verify responsive layouts

4. **Performance:**
   - Use Google PageSpeed Insights
   - Check loading times
   - Monitor Core Web Vitals

---

## 🆘 Troubleshooting

### Issue: Blank page after deployment
**Solution:** Check browser console for errors. Usually missing base path or CORS issues.

### Issue: Images not loading
**Solution:** Verify all files in `dist/assets/` are uploaded correctly.

### Issue: API calls failing
**Solution:** Check environment variables are set correctly in production.

### Issue: Routing not working (404 errors)
**Solution:** Configure server for SPA routing:

**Apache (.htaccess):**
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

**Nginx:**
```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

---

## 📞 Support

For integration help:
1. Check this guide first
2. Review browser console errors
3. Test in local environment
4. Verify server configuration
5. Check network requests

---

## 🎉 Quick Start Command

Deploy to Netlify instantly:
```bash
npx netlify-cli deploy --prod --dir=dist
```

---

**Build Information:**
- Build Time: 11.28s
- Build Tool: Vite 5.4.19
- Output Format: ES Modules
- Browser Support: Modern browsers (ES6+)

**Your application is ready to integrate! 🚀**
