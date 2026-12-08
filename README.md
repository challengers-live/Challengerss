# CHALLENGER for Windows

## GitHub se .exe banana
1. github.com par naya **private** repository banao.
2. Zip extract karke saari files aur folders upload karo (`.github` folder bhi).
3. **Actions** tab kholo, "Build Windows app" ka run poora hone do.
4. Us run ke neeche **CHALLENGER-Windows-Setup** download karo. Andar installer `.exe` hai.

`.github` upload na ho to **Add file > Create new file** se `.github/workflows/build.yml` naam ki file banao aur content paste karo.

## Laptop par banana (Node.js chahiye)
    npm install
    npm start        # app chala kar dekho
    npm run dist     # installer dist/ folder mein banega

## Dhyan rahe
- Installer signed nahi hai, isliye Windows SmartScreen warning de sakta hai.
- Google login app ke andar block ho sakta hai. Email/password use karo.
- Email links ya Google login ke liye Supabase > Authentication > URL Configuration mein `http://localhost:47615/` add karo.
- Website badle to `app/index.html` replace karke dobara build karo.
- F11 full screen, F5 reload.
