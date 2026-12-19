=========================================================================
             DIRECTOR CONTROL SYSTEM - INSTALLATION AND USAGE GUIDE
=========================================================================

To run this project, you need to install Node.js once and then download the
required libraries with a single command.

STAGE 1: DOWNLOADING THE ENGINE (Manual Process)
-------------------------------------------------------------------------
1. Go to https://nodejs.org/ in your web browser.
2. Download the one marked "LTS" (Recommended version).
3. Open the downloaded file and install it on your computer by clicking "Next > Next".
4. It is recommended to restart your computer after the installation is complete.

STAGE 2: DOWNLOADING THE LIBRARIES (Terminal Process - Done Only Once)
-------------------------------------------------------------------------
Open the folder where the project files (html, js) are located.
1. Type "cmd" in the folder's address bar (the path section at the top) and press Enter.
   (A black window will open).

2. Type the following command and press Enter:

   npm install

   *Note: It may take 1-2 minutes depending on your internet speed, please wait.*

STAGE 3: STARTING THE PROGRAM (Before Every Broadcast)
-------------------------------------------------------------------------
Now everything is ready. Whenever you want to run the program:

1. Type "cmd" in the folder to open the black screen.
2. Type the following command and press Enter:

   npm start

3. The Director Control Panel will open.

-------------------------------------------------------------------------
CONNECTING OTHER COMPUTERS (Podium and Head Screens)
-------------------------------------------------------------------------
1. Click the "🔗 LİNKLER" (LINKS) button at the bottom right of the control panel.
2. Enter the IP addresses shown there (e.g., http://192.168.1.XX:3000...) into
   the browsers (Chrome/Edge) of the respective computers.
3. Once the page opens, press the F11 key on your keyboard to make it full screen.
4. If the other computers cannot connect, run "firewall.ac.bat" once as administrator
   on the director computer (it opens port 3000).

-------------------------------------------------------------------------
USAGE NOTES
-------------------------------------------------------------------------
- The green arrow next to a name sends only that screen. Names you have typed but
  not sent stay in the panel.
- Design changes go live immediately. With "ALL" selected, only the setting you
  change is applied to every screen; their other settings are kept.
- The timer on the panel and on timer.html is the same timer.

-------------------------------------------------------------------------
FOR DEVELOPERS
-------------------------------------------------------------------------
   npm test        Runs the automated tests.
   npm run build   Creates the RejiSistemi-win32-x64 folder with RejiSistemi.exe.
                   WARNING: this replaces the folder. To keep saved names, program and
                   backgrounds, first back up lastState.json, program.json and the
                   backgrounds folder from RejiSistemi-win32-x64/resources/app.


Have a Great Broadcast!
