pipeline {

    agent any

    environment {
        DOCKERHUB_CREDENTIALS = credentials('dockerhub-creds')
        IMAGE_NAME = "huzaifa9090/cloud-automation-system"
        IMAGE_TAG = "stable"
    }

    stages {

        stage('Retrieve Source Code') {
            steps {
                echo '=== Retrieving Project from GitHub Repository ==='

                git branch: 'main',
                    url: 'https://github.com/Huzaifamalik9090/cloud-automation-system.git'

                echo '=== Repository Download Completed ==='
            }
        }

        stage('Container Build Process') {
            steps {

                echo '=== Building Docker Container ==='

                sh "docker build -t ${IMAGE_NAME}:${IMAGE_TAG} ."

                echo '=== Authenticating DockerHub ==='

                sh "echo $DOCKERHUB_CREDENTIALS_PSW | docker login -u $DOCKERHUB_CREDENTIALS_USR --password-stdin"

                echo '=== Uploading Container Image ==='

                sh "docker push ${IMAGE_NAME}:${IMAGE_TAG}"

                echo '=== Docker Image Uploaded Successfully ==='
            }
        }

        stage('Kubernetes Deployment Stage') {
            steps {

                echo '=== Deploying Application into Kubernetes Cluster ==='

                sh '''
                    export KUBECONFIG=/var/lib/jenkins/.kube/config

                    kubectl apply -f k8s/deployment.yaml
                    kubectl apply -f k8s/service.yaml

                    kubectl rollout restart deployment/cloud-automation-app

                    kubectl rollout status deployment/cloud-automation-app --timeout=120s

                    echo "=== Active Pods ==="
                    kubectl get pods

                    echo "=== Active Services ==="
                    kubectl get services
                '''
            }
        }

        stage('Monitoring Stack Deployment') {
            steps {

                echo '=== Installing Prometheus and Grafana Stack ==='

                sh '''
                    export KUBECONFIG=/var/lib/jenkins/.kube/config

                    helm repo add prometheus-community https://prometheus-community.github.io/helm-charts || true

                    helm repo update

                    helm upgrade --install monitoring prometheus-community/kube-prometheus-stack \
                    --namespace monitoring \
                    --create-namespace \
                    --set grafana.service.type=NodePort \
                    --set grafana.service.nodePort=32000 \
                    --set prometheus.service.type=NodePort \
                    --set prometheus.service.nodePort=30090 \
                    --timeout 300s

                    kubectl get pods -n monitoring
                    kubectl get svc -n monitoring
                '''

                echo '=== Monitoring Components Installed Successfully ==='
            }
        }
    }

    post {

        success {
            echo '✅ CI/CD Workflow Completed Successfully'
        }

        failure {
            echo '❌ Pipeline Failed — Review Console Logs'
        }

        always {
            sh 'docker logout || true'
        }
    }
}