pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
    }

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
    }

    environment {
        BACKEND_IMAGE = 'blogreact-blogapp-backend:latest'
        FRONTEND_IMAGE = 'blogreact-blogapp-frontend:latest'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Backend Tests and Lint') {
            steps {
                dir('backend') {
                    sh 'npm ci'
                    sh 'npm test'
                    sh 'npm run lint'
                }
            }
        }

        stage('Frontend Lint and Build') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                    sh 'npm run lint'
                    sh 'npm run build'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                sh 'docker build -t $BACKEND_IMAGE ./backend'
                sh 'docker build -t $FRONTEND_IMAGE ./frontend'
            }
        }

        stage('Trivy Security Scan') {
            steps {
               sh 'trivy image --db-repository public.ecr.aws/aquasecurity/trivy-db:2 --ignore-unfixed --exit-code 1 --severity HIGH,CRITICAL $BACKEND_IMAGE'
               sh 'trivy image --db-repository public.ecr.aws/aquasecurity/trivy-db:2 --ignore-unfixed --exit-code 1 --severity HIGH,CRITICAL $FRONTEND_IMAGE'
            }
        }

        stage('Import Images into Minikube') {
            steps {
                sh '''
                    docker save -o backend-image.tar "$BACKEND_IMAGE"
                    docker cp backend-image.tar minikube:/tmp/backend-image.tar
                    docker exec minikube ctr -n k8s.io images import /tmp/backend-image.tar
                    docker exec minikube rm -f /tmp/backend-image.tar
                    rm -f backend-image.tar

                    docker save -o frontend-image.tar "$FRONTEND_IMAGE"
                    docker cp frontend-image.tar minikube:/tmp/frontend-image.tar
                    docker exec minikube ctr -n k8s.io images import /tmp/frontend-image.tar
                    docker exec minikube rm -f /tmp/frontend-image.tar
                    rm -f frontend-image.tar
                '''
            }
        }
        stage('Deploy to Kubernetes') {
            steps {
                sh '''
                    kubectl apply -f k8s/backend.yaml
                    kubectl apply -f k8s/frontend.yaml
                    kubectl apply -f k8s/backend-hpa.yaml
                    kubectl apply -f k8s/frontend-hpa.yaml
                    kubectl apply -f k8s/backend-pdb.yaml
                    kubectl apply -f k8s/frontend-pdb.yaml

                    kubectl rollout restart deployment/backend -n blogapp
                    kubectl rollout restart deployment/frontend -n blogapp

                    kubectl rollout status deployment/backend -n blogapp --timeout=180s
                    kubectl rollout status deployment/frontend -n blogapp --timeout=180s
                '''
            }
        }

        stage('Application Smoke Test') {
            steps {
                sh '''
                    kubectl port-forward -n blogapp svc/frontend-service 18080:8080 > /tmp/blogreact-port-forward.log 2>&1 &
                    PF_PID=$!
                    trap 'kill $PF_PID 2>/dev/null || true' EXIT

                    for i in $(seq 1 30); do
                        if curl -fsS http://127.0.0.1:18080/api/posts -o /tmp/blogreact-smoke.json; then
                            echo "BlogReact API smoke test passed"
                            exit 0
                        fi
                        sleep 2
                    done

                    echo "BlogReact API smoke test failed"
                    exit 1
                '''
            }
        }
    }

    post {
        always {
            echo 'BlogReact CI/CD pipeline finished.'
            cleanWs()
        }
    }
}
