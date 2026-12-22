# GradeLab AI 3.0
### Student Performance Prediction System

A local Flask and SQLite project with two separate experiments. It uses browser charts, numerical models and a rule-based study assistant. The application needs no cloud key. The Python environment requires internet for initial installation.

## Laptop ya phone

Pehle poori ZIP ko **Extract All** karo. Purana data rakhna hai toh pehle neeche migration section dekho. Windows mein Python 3.13 (64-bit) installed hona chahiye.

- Sirf laptop par chalane ke liye **START.bat** double-click karo.
- Laptop aur mobile saath chalane ke liye dono devices ko same private Wi-Fi par connect karo. **MOBILE.bat** double-click karo. Ek baar mein sirf ek launcher chalao.
- Laptop par login screen ke neeche QR scan karo. Admin aur Teacher ke liye header mein Phone QR bhi hai. Phone ka camera QR open na kare toh terminal mein dikhaya gaya Student link browser mein kholo aur pairing code bharo. Phone mein 127.0.0.1 mat daalo. Laptop chalu rakho.
- Mobile listener students ke liye hai. Owner, Admin aur Teacher laptop ke localhost address se login karte hain. Sign out ya restart ke baad QR dobara scan karo.
- Wi-Fi demo uses unencrypted HTTP and the same SQLite database. Only use a trusted private network, made-up profiles and a unique demo password. Keep the QR and owner code private. Do not forward ports or use this on public Wi-Fi. Stop with Ctrl+C.
- The program tries a local private IPv4 address. If it picks a virtual adapter, run the app with the laptop's actual Wi-Fi IPv4 from Windows network properties, for example `python app.py --mobile --ip 192.168.1.20` (replace the example IP). Guest Wi-Fi isolation or firewall policy can prevent the connection. Use local laptop mode if unavailable.
- Training can take a little time. Agar browser auto-open na ho toh laptop mein http://127.0.0.1:5000 kholo.

## Windows / VS Code par kaise chalayein

1. ZIP file par right-click → **Extract All**. Purane project mein files mix mat karo.
2. VS Code mein **File → Open Folder** se woh folder select karo jisme app.py, requirements.txt aur static folder saath mein hain.
3. **Terminal → New Terminal** mein ye commands ek-ek karke chalao. Python 3.13 (64-bit) ke liye recommended setup neeche hai.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

Agar Python pehle se isi environment mein setup hai, toh simplest option use kar sakte ho.

```powershell
python -m pip install -r requirements.txt
python app.py
```

Phone demo ke liye last command ki jagah `python app.py --mobile` chalao. Virtual environment use kar rahe ho toh `.\.venv\Scripts\python.exe app.py --mobile` chalao.

Alternative: Windows mein START.bat double-click karo. Ye local .venv banata hai aur packages install karta hai. Pehli baar download mein time lagega. Sirf ek method use karo.

4. Training ke baad **http://127.0.0.1:5000** open hoga. Browser apne aap na khule toh link manually open karo. Terminal ko chalu rakho. Live Server ya index.html direct open mat karo.
5. **Create student account** par click karo. Full name, naya enrollment ID, semester, username, password aur confirm password bharna hai. Username mein 3–32 characters aur password mein 8–128 characters use karo.
6. **Continue to academic profile** → academic details bharo. Practice ke liye **Fill demo values** bhi use kar sakte ho. **Create account & sign in** se student dashboard khul jayega. Admin approval zaruri nahi hai.
7. **Edit academic details** se semester aur 12 inputs update karo. **Subjects** mein subject marks aur lectures bhar sakte ho. Subject attendance aur overall attendance alag values hain. ML prediction ke changes ko history mein save karo. Actual final marks aur enrollment ID student khud nahi badal sakta.
8. Home par Hindi / English switch hai. Pehli baar short tutorial dikhega. **How to use → Replay tour** se phir dekh sakte ho. Phone par bottom bar se Home, Predict, Subjects, Progress aur More khulte hain. More se Attendance, Study plan, Reports aur Sign out milte hain.
9. **Predict my marks** → Academic details → Daily routine → Performance & goal → Predict my marks. Har field ka i button example batata hai. Test inputs se saved profile nahi badalta. **Save to my progress** se result save hota hai. Latest saved target Home par dikhta hai. Home ka score saved profile se aata hai.
10. Ctrl+C se server band karo. Agli baar wahi Python command chalao aur saved username/password se Sign in karo.

### Pehle se GradeLab 2.0 ya 2.1 ka data hai?

Old application ko Ctrl+C se band karo. Purane folder ki gradelab.sqlite3 file ki private backup copy rakho. Naye folder ko pehli baar chalane se pehle purani database file ki copy naye app.py ke paas rakho. Existing file ko overwrite mat karo. App missing tables automatically add karta hai. Agar aapne naya app pehle hi chala diya hai, toh ZIP fresh folder mein extract karke yeh steps follow karo. Dono databases automatically merge nahi hote.

Existing accounts ke login credentials wahi rahenge. Purani class list mein enrollment ID already hai toh usse register karke purana data nahi milega. Admin se Settings mein linked login banwao. Admin-created students ke marks teacher manage karta hai. Self-registered profiles are editable by that student and visible to staff. Registration does not verify enrollment with a university or send OTPs. Use fictional demo IDs. All accounts exist on this local installation only.

### Optional admin setup

Fresh installation par **Computer owner setup** kholo. Server terminal ka private owner code bharo, owner ka username aur password set karo. Demo chahiye toh Load 16 fictional profiles select karo. Code restart par badalta hai. Code kisi se share mat karo. Pehle se admin hai toh seedha Sign in karo. Admin ki zarurat tab hai jab staff accounts banana ho, data manage karna ho ya password reset karna ho. Self-registration ke liye koi owner code nahi chahiye.

## Quick college demo (admin account with fictional data)

1. Dashboard → check predicted and actual marks. Pass threshold is 40, and the review flag also checks estimates under 55 or attendance below 65%. These are demo rules.
2. ML prediction → select DEMO-03 (Kabir). Keep Linear regression, target 75 and study time 2. Save to history, then change study hours to 7. Show that the estimated score changes. The horizontal target line is a comparison tool, not an input.
3. ML models → compare CV MAE, test MAE, RMSE, R² and permutation importance. Admin can retrain from the synthetic training CSV.
4. UCI research → select Predict final grade. Explain why a previous-grade baseline is worth testing.
5. Students → Sample CSV → import it once. Use unique codes for later imports. A matching .xlsx first sheet is supported. Blank actual marks are allowed. Edit through Students, then export the results.
6. Subjects → add or update a subject. Study planner prioritizes the latest semester. The assistant answers four common questions with local rules. A subject scenario substitutes that subject's mark for previous marks in the overall demo, so it is not a separately validated subject model.
7. Reports → download PDF and Excel. For monthly reports, filter saved scenarios and use Print → Save as PDF. History restores past inputs against the current model.
8. Settings → create Teacher and Student accounts. Select the student enrollment for a Student login. Switch accounts by signing out.

## Access and recovery

- Admin can manage logins, delete profiles, retrain, back up and perform teaching tasks. Deleting a profile also removes its linked student login, subjects and history.
- Teacher can view the class, add and edit profiles, import, manage subjects and export. Student can access only the linked record, explore scenarios and save own predictions.
- Forgot password? Ask the admin to reset your account in Settings. If you are the computer owner and forgot the admin password, stop the server and run `python app.py --reset-admin` with the same Python interpreter. Restart normally. This local recovery method assumes trusted access to the PC.
- Use localhost by default. Enable private Wi-Fi demo mode only for a short demonstration. Use fictional data. The local database is unencrypted. Student screens support Hindi and English. Staff tools, some validation messages and exports remain in English. For Hindi names, use Excel if a PDF font cannot display the characters. Keep backups private. To restore, stop the app, keep a copy of the current database, and place a trusted backup named gradelab.sqlite3 next to app.py. Restart.
- If port 5000 is busy, stop the earlier app with Ctrl+C. For missing modules, use the same interpreter for pip and app.py. To run without opening Chrome automatically use `python app.py --no-browser`.

## Data, evaluation and limitations

- students.csv has 1,500 simulated profiles, 12 features and final_marks. generate_data.py documents the assumptions and seed. The weighted formula, penalties and noise are invented for this exercise. Running the generator overwrites the synthetic CSV. The app does not learn from imported student records.
- A fixed 80/20 split reserves 300 rows for testing. Five-fold CV on training rows chooses the regressor by lowest MAE. Models include linear regression, decision tree, random forest and XGBoost when installed. Logistic regression estimates pass probability on the synthetic labels. K-Means groups similar standardized inputs. Group names are arbitrary.
- UCI Mathematics uses 395 real secondary-school records with original marks out of 20. Earlier period grades G1 and G2, weekly study category, prior failures and absences predict G3. This is a retrospective benchmark. Absence totals may be unavailable at the time of early prediction. The model does not apply to college grading.
- Source: Paulo Cortez (2008), [Student Performance](https://doi.org/10.24432/C5TG7T), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). uci_math.csv retains only G1, G2, studytime, failures, absences and G3 from student-mat.csv, reordered and converted to comma-separated numeric fields.
- sample_class.csv is a fictional class derived from the simulation; subject histories are generated for demonstration. These rows are not independent model tests. static/import.csv provides two additional fictional examples.
- Grade points and attendance thresholds illustrate calculations. Use your institution's official rules separately. No result should determine admission, grading or other academic decisions.

## Files and checks

- app.py handles routes, sessions and SQLite. learning.py trains the models. exports.py handles import and reports. static/ includes the UI and a local copy of Chart.js 4.4.7 (see Chart_LICENSE.md).
- Run `python -m unittest -v` in the chosen environment. Tests use a temporary database.
- Keep all source files and static/ together in a separate public GitHub repository. Include the CSV files, requirements.txt and PDF project report. Never publish .venv, gradelab.sqlite3, private exports, backup files or personal student data. Check the report author and review and run the code in the course-designated tool before submission.
