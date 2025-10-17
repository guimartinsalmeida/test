# Steps to run this sandbox testing app

1. Open a new terminal
2. Run "npm run dev" on main project and keep it running
3. Copy the URL of the dev server of the app. Something like "http:http://localhost:5174/messenger/"
4. Edit the file /test/js/index.js:
    - line 6: Change the URL for your local dev server
    - line 7: Change for a valid JWT obtained via /authenticate API
5. Open a second terminal
6. cd test
7. Run "npm install" if you still didn't installed the node_modules
8. Run "npm run start"
9. Test if the iFrame is rendering correctly and the actions are being executed
