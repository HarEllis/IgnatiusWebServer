# Build Release Workflow Setup Guide

## Overview

The GitHub Actions workflow now accepts **Build Number** and **Build Date** as manual inputs when you trigger a build.

## Files Modified/Created

1. **.github/workflows/build-and-release.yml** - Updated workflow with manual inputs
2. **src/lib/build-info.json** - Template file for build information
3. **src/lib/view/about.html** - Updated to display build information

## How to Use

### Step 1: Trigger the Workflow

1. Go to your GitHub repository: https://github.com/HarEllis/IgnatiusWebServer
2. Click on **"Actions"** tab
3. Click on **"Build and Create Release Draft"**
4. Click **"Run workflow"** button (top right)

### Step 2: Enter Build Information

A form will appear with two inputs:

- **Build Number** (e.g., `1`, `2`, `3`)
- **Build Date** (e.g., `January 15, 2026`, `December 23, 2026`)

Enter your desired values and click **"Run workflow"**

### Step 3: Monitor the Build

- The workflow will start automatically
- Watch the logs in the Actions tab
- It will build your app and create a **draft release**

### Step 4: Review and Publish

1. Go to **"Releases"** tab
2. Find the draft release
3. The release will show:
   - Build Number
   - Build Date  
   - Version
   - Git commit info
4. Download and test the artifacts
5. When ready, click **"Edit"** and change from draft to published

## What the Workflow Does

1. **Accepts inputs**: Build Number and Build Date from you
2. **Creates build-info.json**: A file containing:
   - Your build number
   - Your build date
   - Git commit hash
   - Branch name
   - Timestamp
3. **Builds the app**: Runs npm install and Grunt
4. **Creates artifacts**: Zips everything into a release archive
5. **Creates draft release**: Posts it to GitHub (not published yet)
6. **Displays in app**: The build info appears in the Help page as:
   ```
   Build {number} | {date}
   ```

## Example

**When you run the workflow with:**
- Build Number: `1`
- Build Date: `November 12, 2026`

**The app will display:**
```
Build 1 | November 12, 2026
```

## Build Info Display

The build information is automatically displayed in the Help page of your application.

If the build-info.json file is not found, the app continues to work normally (no errors).

## Default Values

If you don't enter anything, defaults are:
- Build Number: `1`
- Build Date: `January 1, 2026`

You can change these each time you run the workflow.

## Notes

- The workflow only runs on **manual trigger** (workflow_dispatch)
- Releases are created as **drafts** so you can review before publishing
- All artifacts are included in the release for download
- The release tag format is: `v{version}-build-{number}`
