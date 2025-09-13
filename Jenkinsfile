pipeline {
  agent any

  environment {
    IMAGE = "quiz-service"                     // service name
    DOCKERHUB_REPO = "lokii7"  // 🔹 replace with your DockerHub username
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Build Docker image') {
      steps {
        sh "docker build -t ${IMAGE}:latest ."
      }
    }

    stage('Push to DockerHub') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-creds',
                                          usernameVariable: 'DH_USER',
                                          passwordVariable: 'DH_PASS')]) {
          sh '''
            echo $DH_PASS | docker login -u $DH_USER --password-stdin
            docker tag ${IMAGE}:latest ${DOCKERHUB_REPO}/${IMAGE}:latest
            docker push ${DOCKERHUB_REPO}/${IMAGE}:latest
          '''
        }
      }
    }
  }
}

