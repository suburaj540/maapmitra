# MaapMitra: build your first Android APK from a MacBook
No Terminal, Git commands, Android Studio or Node.js installation is needed for this route. You need a GitHub account and internet access.

## A. Prepare the source files
1. Download the MaapMitra source ZIP from ChatGPT. Open Finder → Downloads.
2. Double-click the ZIP to extract it. Open the extracted **maapmitra** folder. You should see App.tsx, app.json, package.json, package-lock.json, assets, src, tests, docs and this guide.
3. Press **Command + Shift + . (period)** in Finder to display hidden files. You should also see **.github** and **.gitignore**. The first contains the build workflow. Do not upload the ZIP itself or an outer folder containing the project folder.

## B. Create your personal repository
4. Open https://github.com in Chrome or Safari. Click **Sign in** (or **Sign up** if you don't yet have an account and complete verification).
5. Open https://github.com/new. This is the New repository page.
6. Under Owner, choose your own GitHub account. Repository name: **maapmitra**. Description: **Everyday currency, measurement and fuel conversions**.
7. Select **Private** for now. Turn on **Add README** to initialize the repository. Leave the gitignore and license templates unset. Click **Create repository**.
8. On the repository's **Code** tab, click **Add file → Upload files**.
9. Switch to Finder. Inside maapmitra, select all files and folders (Command+A while hidden files are visible), then drag the selection into GitHub's upload area. Do not drag the enclosing maapmitra folder.
10. Wait for the file list. Check that App.tsx and package.json are at the root, not inside another maapmitra folder. Enter **Upload MaapMitra v1.2** for the commit message. Commit directly to the main branch. Click **Commit changes** (confirm if a dialog appears).
11. On the Code tab, check that the repository contains assets, src, tests, docs, package.json and **.github/workflows/android-apk.yml**. Click folders to check the latter.

### If the hidden workflow folder was skipped
12. From the root Code tab, click **Add file → Create new file**.
13. In the file name field type **.github/workflows/android-apk.yml** (slashes create folders).
14. In Finder open **docs/android-apk-workflow.txt** with TextEdit. Select all the text and copy it. Paste it into the new GitHub file's editor. Click **Commit changes**, enter **Add Android APK build workflow**, commit directly to main and confirm.
15. If .gitignore was skipped too, add it with the same Create new file process using the exact text from the local hidden .gitignore file.

## C. Let GitHub build the APK
16. Click the repository's **Actions** tab. If prompted to enable workflows, enable them for your own repository.
17. Click **Build Android test APK** in the workflow list. The upload may already have started a run automatically. If it did, click that latest run. Otherwise click **Run workflow**, select branch **main**, then click the green **Run workflow** button inside the menu.
18. Wait for the run to finish (the first native build can take many minutes). Yellow indicates queued/in progress, green indicates success, red indicates failure.
19. Click the successful workflow run. Scroll down to **Artifacts**. Click **MaapMitra-Android-APK**. The download is a ZIP; double-click it in Finder to find the APK, typically app-release.apk.
20. If the run is red, open the failed job, expand the step with the red X, and share a screenshot or the error lines with ChatGPT. Do not share passwords, tokens or secrets. We can fix the project and rerun the workflow.

## D. Install on an Android phone
21. Transfer the extracted APK to your Android phone using a trusted method (for example your own cloud storage). Open the APK from Downloads or Files.
22. Follow the phone's install prompt. Android may require temporary permission to install from that specific file source. Only install your own trusted APK and disable that permission afterwards. If your phone is managed by an employer, follow its policies.
23. Open MaapMitra and check currency rates, offline length/fuel conversions and the appearance selector.
24. Enter a conversion and tap **Save** beside its widget favourite. Return to the home screen, long-press an empty area, choose **Widgets**, find MaapMitra, and add the desired Currency, Measurements or Fuel widget. Tap the widget to reopen its saved conversion. Launcher steps and widget sizes vary.

## E. iPhone comes next
An APK is for Android only. An iPhone needs a signed native iOS build that includes the WidgetKit extension. We will use Expo EAS or Xcode on your MacBook, then TestFlight for testing. GitHub's Android build does not produce an iOS app. See README for the technical route. TestFlight/App Store distribution requires Apple Developer Program membership.

## Notes
- The included GitHub workflow builds a test-signed standalone APK, not a production Play Store artifact. GitHub-hosted Actions quotas depend on account and repository settings.
- The app source has passed logic and bundle checks; the first real native build and phone/widget tests are still pending.
- The three widgets show one saved favourite each. If you add two of the same type, they show the same favourite. Currency widgets show a saved reference rate and date; open the app to refresh it. The offline widgets need no network.
