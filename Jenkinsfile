pipeline {
  agent any
  environment {
    REGISTRY = "docker.io"
    IMAGE = "quiz-service"
    DOCKERHUB_CREDS = credentials('dockerhub-creds')
    DOCKERHUB_USER = "${DOCKERHUB_CREDS_USR}"
    DOCKERHUB_PASS = "${DOCKERHUB_CREDS_PSW}"
  }
  stages {
    stage('Checkout') { steps { checkout scm } }
    stage('Build') { steps { sh 'docker build -t $DOCKERHUB_USER/quiz-service:latest .' } }
    stage('Login') { steps { sh 'echo $DOCKERHUB_PASS | docker login -u $DOCKERHUB_USER --password-stdin' } }
    stage('Push') { steps { sh 'docker push $DOCKERHUB_USER/quiz-service:latest' } }
  }
}
