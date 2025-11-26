# How to Upload This Project to GitHub

Follow these step-by-step instructions to create a new GitHub repository and upload your files.

## Prerequisites

1. **GitHub Account**: Create one at [github.com](https://github.com) if you don't have one
2. **Git Installed**: Download from [git-scm.com](https://git-scm.com/)

## Method 1: Using GitHub Web Interface (Easiest)

### Step 1: Create a New Repository

1. Go to [github.com](https://github.com)
2. Click the **+** icon in the top right
3. Select **New repository**
4. Fill in the details:
   - **Repository name**: `rise360-essay-box` (or your preferred name)
   - **Description**: "Dynamic essay/survey tool for Articulate Rise 360 with SCORM integration"
   - **Public** or **Private**: Choose based on your needs
   - ✅ Check "Add a README file" (you'll replace it)
   - Choose **MIT License**
5. Click **Create repository**

### Step 2: Upload Your Files

1. In your new repository, click **Add file** → **Upload files**
2. Drag and drop ALL the files from this folder:
   - `kevin.js`
   - `README.md`
   - `LICENSE`
   - `.gitignore`
   - `example.html`
3. Add a commit message: "Initial commit - Rise 360 Essay Box"
4. Click **Commit changes**

Done! Your repository is live.

---

## Method 2: Using Git Command Line (Recommended for Developers)

### Step 1: Create Repository on GitHub

1. Go to [github.com](https://github.com)
2. Click **+** → **New repository**
3. Name it: `rise360-essay-box`
4. **Don't** check any initialization options
5. Click **Create repository**

### Step 2: Initialize Local Repository

Open your terminal/command prompt in the folder containing these files, then run:

```bash
# Initialize git repository
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial commit - Rise 360 Essay Box with SCORM integration"

# Add your GitHub repository as remote (replace YOUR-USERNAME)
git remote add origin https://github.com/YOUR-USERNAME/rise360-essay-box.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: Verify

Visit: `https://github.com/YOUR-USERNAME/rise360-essay-box`

You should see all your files!

---

## Method 3: Using GitHub Desktop (Easy GUI)

### Step 1: Install GitHub Desktop

Download from [desktop.github.com](https://desktop.github.com/)

### Step 2: Create Repository

1. Open GitHub Desktop
2. Click **File** → **New Repository**
3. Fill in:
   - **Name**: `rise360-essay-box`
   - **Local Path**: Choose where to save it
   - ✅ Check "Initialize with README"
   - **Git ignore**: None
   - **License**: MIT
4. Click **Create Repository**

### Step 3: Add Your Files

1. Copy all files from this folder into the repository folder
2. GitHub Desktop will show the changes
3. Write commit message: "Initial commit - Rise 360 Essay Box"
4. Click **Commit to main**
5. Click **Publish repository**
6. Choose Public or Private
7. Click **Publish repository**

Done!

---

## Quick Reference: Your Repository URL

After creating, your repo will be at:

```
https://github.com/YOUR-USERNAME/rise360-essay-box
```

Share this link to let others use your script!

---

## Next Steps

### Add a Demo

Host `example.html` on GitHub Pages:

1. Go to your repository **Settings**
2. Scroll to **Pages** section
3. Source: **main branch** → **/ (root)**
4. Click **Save**
5. Your demo will be live at: `https://YOUR-USERNAME.github.io/rise360-essay-box/example.html`

### Customize README

Edit `README.md` to add:
- Your name/organization
- Screenshots
- Live demo link
- Contact information

---

## Troubleshooting

### "Git is not recognized"
You need to install Git from [git-scm.com](https://git-scm.com/)

### "Permission denied (publickey)"
You need to set up SSH keys or use HTTPS with personal access token.

See: [GitHub SSH Guide](https://docs.github.com/en/authentication/connecting-to-github-with-ssh)

### "Repository not found"
Double-check you replaced `YOUR-USERNAME` with your actual GitHub username.

---

## Need Help?

- [GitHub Documentation](https://docs.github.com/)
- [Git Basics](https://git-scm.com/book/en/v2/Getting-Started-Git-Basics)
- [GitHub Learning Lab](https://lab.github.com/)
