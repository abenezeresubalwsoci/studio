# Wava - Referral Earnings Platform

This is a Next.js application built in Firebase Studio.

## 📥 How to Download the Project
1. **Find the Button**: Look at the top right corner of the Firebase Studio header.
2. **Click Download**: Click the **Download** icon (cloud with an arrow).
3. **Save ZIP**: Your browser will download a ZIP file containing the full source code.

## 🚀 Local Development
1. **Extract**: Unzip the downloaded folder.
2. **Install**: Run `npm install` in your terminal.
3. **Run**: Run `npm run dev` to start the local development server at `http://localhost:3000`.

## 📤 How to Export to GitHub
1. **Create Repo**: Create a new repository on [GitHub](https://github.com).
2. **Initialize Git**:
   ```bash
   git init
   git add .
   git commit -m "Export from Firebase Studio"
   ```
3. **Push to GitHub**:
   - Run the following commands:
     ```bash
     git remote add origin <your-repository-url>
     git branch -M main
     git push -u origin main
     ```

## ✨ Features
- **4-Digit Referral Codes**: Every user gets a unique numeric ID for networking.
- **Admin Panel**: Complete balance control, withdrawal approval/rejection, and user directory.
- **Referral Logic**: 100 Birr bonus for active referrers when their referred user activates (300 Birr deposit).
- **Secure Withdrawals**: Direct liquidation to Telebirr with automated balance updates.
- **Payment Verification**: Dedicated Telegram support (@Wava_support) for manual activation proof.

## 🌐 Deployment
This project is configured for **Firebase App Hosting**. When you push to your GitHub repository, you can connect it to Firebase App Hosting in the Firebase Console for automatic CI/CD deployments.
