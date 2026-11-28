/*
 * Multibranch Pipeline - CONTINUOUS INTEGRATION
 * ---------------------------------------------
 * Branch behaviour (see project specification, Part 3):
 *   feature/* : Checkout, Install & Test, Coverage, Dependency Audit
 *   develop   : + Build
 *   main      : + SonarQube Analysis, Quality Gate, Build, Archive Artifact
 *
 * The multibranch job is expected to be named "SQE_Final_Project", so the
 * main branch job is "SQE_Final_Project/main". The CD pipeline copies from
 * that job using the CI build number supplied as a parameter.
 */
pipeline {
  agent { label 'linux && docker' }

  options {
    timestamps()
    buildDiscarder(logRotator(numToKeepStr: '30'))
    disableConcurrentBuilds()
    skipDefaultCheckout(true)
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Install and Test') {
      steps {
        sh 'npm ci'
        sh 'npm test'
      }
    }

    stage('Generate Coverage') {
      steps {
        sh 'npm run test:coverage'
      }
      post {
        always {
          archiveArtifacts artifacts: 'coverage/lcov.info', allowEmptyArchive: true
        }
      }
    }

    stage('SonarQube Analysis') {
      when { branch 'main' }
      steps {
        withSonarQubeEnv('SonarQube') {
          withCredentials([string(credentialsId: 'sonarqube-token', variable: 'SONAR_TOKEN')]) {
            sh 'sonar-scanner -Dsonar.host.url=http://host.docker.internal:9000 -Dsonar.token=$SONAR_TOKEN'
          }
        }
      }
    }

    stage('Quality Gate') {
      when { branch 'main' }
      steps {
        withCredentials([string(credentialsId: 'sonarqube-token', variable: 'SONAR_TOKEN')]) {
          timeout(time: 5, unit: 'MINUTES') {
            sh '''
              set -e
              TASK=$(grep ceTaskId .scannerwork/report-task.txt | cut -d= -f2)
              parse() { node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{console.log(eval('JSON.parse(s).'+process.argv[1]))}catch(e){console.log('UNKNOWN')}})" "$1"; }
              for i in $(seq 1 60); do
                TASK_STATUS=$(curl -s -H "Authorization: Bearer $SONAR_TOKEN" "http://host.docker.internal:9000/api/ce/task?id=$TASK" | parse task.status)
                if [ "$TASK_STATUS" = "SUCCESS" ]; then break; fi
                if [ "$TASK_STATUS" = "FAILED" ]; then echo "SonarQube analysis failed"; exit 1; fi
                sleep 5
              done
              GATE=$(curl -s -H "Authorization: Bearer $SONAR_TOKEN" "http://host.docker.internal:9000/api/qualitygates/project_status?projectKey=sqe-react-cicd-grade-calculator" | parse projectStatus.status)
              echo "Quality gate status: $GATE"
              [ "$GATE" = "OK" ] || exit 1
            '''
          }
        }
      }
    }

    stage('Build') {
      when {
        anyOf {
          branch 'main'
          branch 'develop'
        }
      }
      steps {
        sh 'npm run build'
      }
    }

    stage('Archive Artifact') {
      when { branch 'main' }
      steps {
        sh '''
          set -e
          rm -rf stage
          mkdir -p stage/site
          cp -R dist/. stage/site/
          cp Dockerfile stage/
          tar -czf react-app-${BUILD_NUMBER}.tar.gz -C stage .
          echo "Archived react-app-${BUILD_NUMBER}.tar.gz"
          tar -tzf react-app-${BUILD_NUMBER}.tar.gz
        '''
        archiveArtifacts artifacts: "react-app-${BUILD_NUMBER}.tar.gz", fingerprint: true
      }
    }
  }

  post {
    always {
      echo "Branch: ${env.BRANCH_NAME} | CI build: ${env.BUILD_NUMBER}"
      deleteDir()
    }
    failure {
      echo "CI failed on branch ${env.BRANCH_NAME}, build ${env.BUILD_NUMBER}."
    }
  }
}
