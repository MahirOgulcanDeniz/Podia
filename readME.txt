=========================================================================
             DIRECTOR CONTROL SYSTEM - INSTALLATION AND USAGE GUIDE
=========================================================================

To run this project, you need to download the necessary "engine" (Node.js) from the internet
and install the required "parts" (Libraries) via the terminal.

STAGE 1: DOWNLOADING THE ENGINE (Manual Process)
-------------------------------------------------------------------------
1. Go to https://nodejs.org/ in your web browser.
2. Download the one marked "LTS" (Recommended version).
3. Open the downloaded file and install it on your computer by clicking "Next > Next".
4. It is recommended to restart your computer after the installation is complete.

STAGE 2: DOWNLOADING THE PARTS (Terminal Process - Done Only Once)
-------------------------------------------------------------------------
Open the folder where the project files (html, js) are located.
1. Type "cmd" in the folder's address bar (the path section at the top) and press Enter.
   (A black window will open).

2. Copy the command below, paste it into the black screen, and press Enter:
   (This command creates the project identity)
   
   npm init -y

3. When the process is finished, paste the command below and press Enter:
   (This command downloads Electron, Express, and Socket.io from the internet)
   
   npm install electron express socket.io

   *Note: It may take 1-2 minutes depending on your internet speed, please wait.*

STAGE 3: FINAL CONFIGURATION (Package.json)
-------------------------------------------------------------------------
1. Open the created "package.json" file in the folder with Notepad.
2. Find the section that says "scripts". It probably says something like this:
   "test": "echo \"Error: no test specified\" && exit 1"

3. Delete that line and paste this instead:
   "start": "electron ."

4. Save and close the file.

STAGE 4: STARTING THE PROGRAM (Before Every Broadcast)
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

Have a Great Broadcast!
