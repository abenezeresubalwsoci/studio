# Wava - Referral Earnings Platform

This is a Next.js application built in Firebase Studio.

## Features
- **4-Digit Referral Codes**: Every user gets a unique numeric ID for networking.
- **Admin Panel**: Complete balance control, withdrawal approval/rejection, and user directory.
- **Referral Logic**: 100 Birr bonus for active referrers when their referred user activates (300 Birr deposit).
- **Secure Withdrawals**: Direct liquidation to Telebirr with automated balance updates.

## How to export to GitHub

1. **Download the code**: Use the "Download" button in the Firebase Studio interface to save the project as a ZIP file.
2. **Extract**: Unzip the folder on your local machine.
3. **Initialize Git**:
   ```bash
   git init
   git add .
   git commit -m "Export from Firebase Studio"
   ```
4. **Push to GitHub**:
   - Create a new repository on GitHub.
   - Run the following commands:
     ```bash
     git remote add origin <your-repository-url>
     git branch -M main
     git push -u origin main
     ```

## Deployment
This project is configured for **Firebase App Hosting**. When you push to your GitHub repository, you can connect it to Firebase App Hosting in the Firebase Console for automatic CI/CD deployments.
