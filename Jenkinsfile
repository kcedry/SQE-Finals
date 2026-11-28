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
        // Requires SonarQube Scanner installed on the agent and registered
        // under Manage Jenkins -> Tools -> SonarQube Scanner.
        withSonarQubeEnv('SonarQube') {
          sh 'sonar-scanner'
        }
      }
    }

    stage('Quality Gate') {
      when { branch 'main' }
      steps {
        timeout(time: 5, unit: 'MINUTES') {
          // abortPipeline: true prevents Build and Archive when the gate fails.
          waitForQualityGate abortPipeline: true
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
