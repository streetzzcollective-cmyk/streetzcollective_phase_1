# Vercel Deployment Guide

## Prerequisites
- A Vercel account (sign up at https://vercel.com)
- Your Supabase URL and Anon Key
- Git repository (GitHub, GitLab, or Bitbucket)

## Deployment Steps

### Option 1: Deploy via Vercel CLI (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy from your project directory**
   ```bash
   vercel
   ```

4. **Set Environment Variables**
   ```bash
   vercel env add VITE_SUPABASE_URL
   vercel env add VITE_SUPABASE_ANON_KEY
   ```
   Then paste your values when prompted.

5. **Deploy to Production**
   ```bash
   vercel --prod
   ```

### Option 2: Deploy via Vercel Dashboard

1. **Push your code to Git**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Go to Vercel Dashboard**
   - Visit https://vercel.com/new
   - Click "Import Project"
   - Select your Git repository

3. **Configure Project**
   - Framework Preset: **Vite**
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `dist`

4. **Add Environment Variables**
   In the "Environment Variables" section, add:
   - `VITE_SUPABASE_URL` = your_supabase_url
   - `VITE_SUPABASE_ANON_KEY` = your_supabase_anon_key

5. **Deploy**
   - Click "Deploy"
   - Wait for the build to complete

## Post-Deployment

### Update Supabase Settings
1. Go to your Supabase Dashboard
2. Navigate to Authentication → URL Configuration
3. Add your Vercel URL to:
   - **Site URL**: `https://your-project.vercel.app`
   - **Redirect URLs**: `https://your-project.vercel.app/**`

### Configure Custom Domain (Optional)
1. Go to your project settings in Vercel
2. Navigate to "Domains"
3. Add your custom domain
4. Update DNS records as instructed

### Enable Automatic Deployments
- Every push to your main branch will automatically deploy
- Preview deployments are created for pull requests

## Environment Variables Required

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | `https://xxxxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous key | `eyJhbGc...` |

## Troubleshooting

### Build Fails
- Check that all dependencies are in `package.json`
- Ensure environment variables are set correctly
- Review build logs in Vercel dashboard

### Routes Not Working
- The `vercel.json` file includes rewrites for SPA routing
- All routes will fall back to `/index.html`

### Assets Not Loading
- Check that asset paths are relative, not absolute
- Ensure assets are in the `public` or `src/assets` folder

### Supabase Connection Issues
- Verify environment variables are set in Vercel
- Check Supabase URL configuration includes your Vercel domain
- Ensure CORS settings in Supabase allow your domain

## Performance Optimization

The `vercel.json` configuration includes:
- ✅ Automatic SPA routing
- ✅ Asset caching (1 year)
- ✅ Automatic compression
- ✅ Global CDN distribution

## Monitoring

- View analytics in Vercel Dashboard
- Set up monitoring alerts
- Review build and function logs

## Useful Commands

```bash
# Deploy to preview
vercel

# Deploy to production
vercel --prod

# View deployment logs
vercel logs

# List deployments
vercel ls

# Pull environment variables locally
vercel env pull
```

## Next Steps

1. ✅ Website deployed to Vercel
2. Configure custom domain (optional)
3. Set up monitoring and analytics
4. Enable preview deployments for testing
5. Configure CI/CD workflows

---

**Your site will be live at:** `https://your-project-name.vercel.app`

For more information, visit: https://vercel.com/docs
