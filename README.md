# React CI CD with Jenkins

This is my grade calculator app for the Software Quality Engineering final project. I use it to practice building a React app, testing it, checking it with SonarQube, and deploying it with Docker through Jenkins.

## Files in this folder

- `src/App.jsx`: the screen with a score input and the letter grade result.
- `src/utils/gradeCalculator.js`: the functions that work out the letter grade, grade points, GPA, and standing.
- `src/utils/gradeCalculator.test.js`: tests for the calculation functions.
- `src/App.test.jsx`: tests for the screen.
- `vite.config.js`: Vite and Vitest setup, coverage settings, and the 80 percent limit.
- `package.json` and `package-lock.json`: packages used by the app.
- `Jenkinsfile`: the CI pipeline for the multibranch job.
- `Jenkinsfile.cd`: the CD pipeline for the deployment job.
- `Dockerfile`: puts the built site inside an nginx image.
- `sonar-project.properties`: tells SonarQube where the source and coverage file are.
- `docs/SQE_Final_Submission_Report.pdf`: my written report.
- `.gitignore`: keeps out node_modules, coverage, dist, and other generated files.

## Running it on my machine

I used Node 22.

```
npm ci
npm run dev
npm test
npm run test:coverage
npm run build
npm audit
```

The dev server opens at http://localhost:5173. The coverage command writes `coverage/lcov.info`, which SonarQube reads.

## Branches

I pushed three branches to GitHub:

- `main`: the stable version. It runs tests, coverage, SonarQube, the quality gate, the build, and archives the artifact.
- `develop`: runs tests, coverage, and the build.
- `feature/grade-calculator-ui`: runs tests and coverage only.

## Jenkins setup

I made a Multibranch Pipeline called `SQE_Final_Project` and pointed it at the GitHub repository. The job finds the three branches above. The script path is `Jenkinsfile`.

For SonarQube I added a server called `SonarQube` in Jenkins system settings and a webhook pointing to `/sonarqube-webhook/`. The quality gate needs at least 80 percent coverage. If the gate fails on main, the build and archive stages do not run.

The stage list for each branch is:

| Stage | feature | develop | main |
|---|---|---|---|
| Checkout | yes | yes | yes |
| Install and test | yes | yes | yes |
| Coverage | yes | yes | yes |
| SonarQube analysis | no | no | yes |
| Quality gate | no | no | yes |
| Build | no | yes | yes |
| Archive artifact | no | no | yes |

On main the pipeline makes `react-app-<build number>.tar.gz`. The file holds the built site and the Dockerfile. It does not contain node_modules.

## CD job

I made a second Pipeline job called `SQE_Final_CD` using `Jenkinsfile.cd`. It has two parameters:

- `CI_BUILD_NUMBER`: the main build whose artifact I want to deploy.
- `ENVIRONMENT`: DEV, TEST, ACC, or PROD.

The job copies the artifact from `SQE_Final_Project/main`, unpacks it, builds the Docker image from the Dockerfile in the artifact, and starts a container. Each environment has its own name and port: DEV 3001, TEST 3002, ACC 3003, and PROD 3004. The app opens at http://localhost:3001 for DEV. The CD job does not build the React source again.

## Test failure and fix

To show a failure, I can change one expected grade in `src/utils/gradeCalculator.test.js`, push it to the feature branch, and run the job. The test stage stops the pipeline. Then I put the right value back, push again, and the job passes. The cause is a wrong expected value, and the fix is to match the grade rule in `gradeCalculator.js`.

## npm audit

I ran `npm audit`. The final result was zero vulnerabilities. I upgraded the build tools after the first run showed advisories in older versions.

## Evidence I still need to collect

- Screenshot of the three branches in the Multibranch job.
- Console output for the feature test run and the develop test and build.
- Screenshot of the main stages, SonarQube gate, and coverage.
- Screenshot of the archived artifact with its build number.
- Failed run and the passing run after the fix.
- Screenshot of the CD parameters, deployment, and the app in the browser.
- The npm audit output.
