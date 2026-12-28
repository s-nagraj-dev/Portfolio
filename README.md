# S Nagraj - Portfolio

## Import into Eclipse
1. Unzip `Nagraj_Portfolio.zip`.
2. In Eclipse: File > Import > General > Existing Projects into Workspace > Next.
3. Select root directory: the `Nagraj_Portfolio` folder. Click Finish.

## Preview
In Project Explorer, right-click `index.html` > Open With > Web Browser.
To use your own browser, set Window > Web Browser first.
You can also double-click `index.html` in Finder.

## Edit
- `index.html` - text and links
- `css/style.css` - colours and layout
- `js/main.js` - menu and animations
- `images/profile.webp` - photo
- `docs/Nagraj_TE_Resume.pdf` - the file behind "Download resume"

## Contact form
Uses FormSubmit (https://formsubmit.co), so it needs a web server, not a double-clicked file.

1. In Terminal, go to this folder and run `python3 -m http.server 8000`.
2. Open http://localhost:8000 and send a test message.
3. Open the activation email FormSubmit sends to s.nagraj.in@gmail.com (check spam) and click the link.
4. Send a second test and check that it arrives.

After hosting the site, test again; a new address may need activating.
