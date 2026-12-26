pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
    }

    options {
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
    }

    environment {
        AWS_REGION = 'ap-south-1'
        AWS_ACCOUNT_ID = '244924579306'
        EKS_CLUSTER_NAME = 'project-04-blogreact-eks'
        ECR_REGISTRY = '244924579306.dkr.ecr.ap-south-1.amazonaws.com'
        BACKEND_REPO = 'blogreact-backend'
        FRONTEND_REPO = 'blogreact-frontend'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Verify AWS Access') {
            steps {
                sh '''
                    aws sts get-caller-identity
                    aws eks update-kubeconfig \
                      --region "$AWS_REGION" \
                      --name "$EKS_CLUSTER_NAME"
                    kubectl get nodes
                '''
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

        stage('SonarQube Cloud Analysis') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'

                    withSonarQubeEnv('SonarCloud') {
                        sh """
                            ${scannerHome}/bin/sonar-scanner \
                              -Dsonar.qualitygate.wait=true \
                              -Dsonar.qualitygate.timeout=300
                        """
                    }
                }
            }
        }

        stage('Build ECR Images') {
            steps {
                sh '''
                    docker build -t "$ECR_REGISTRY/$BACKEND_REPO:$BUILD_NUMBER" ./backend
                    docker build -t "$ECR_REGISTRY/$FRONTEND_REPO:$BUILD_NUMBER" ./frontend
                '''
            }
        }

        stage('Trivy Security Scan') {
            steps {
                sh '''
                    trivy image --db-repository public.ecr.aws/aquasecurity/trivy-db:2 --ignore-unfixed --exit-code 1 --severity HIGH,CRITICAL "$ECR_REGISTRY/$BACKEND_REPO:$BUILD_NUMBER"
                    trivy image --db-repository public.ecr.aws/aquasecurity/trivy-db:2 --ignore-unfixed --exit-code 1 --severity HIGH,CRITICAL "$ECR_REGISTRY/$FRONTEND_REPO:$BUILD_NUMBER"
                '''
            }
        }

        stage('Push Images to ECR') {
            steps {
                sh '''
                    aws ecr get-login-password --region "$AWS_REGION" |
                      docker login --username AWS --password-stdin "$ECR_REGISTRY"

                    docker push "$ECR_REGISTRY/$BACKEND_REPO:$BUILD_NUMBER"
                    docker push "$ECR_REGISTRY/$FRONTEND_REPO:$BUILD_NUMBER"
                '''
            }
        }

        stage('Deploy to Amazon EKS') {
            steps {
                sh '''
                    kubectl apply -f k8s/backend.yaml
                    kubectl apply -f k8s/frontend.yaml
                    kubectl apply -f k8s/backend-hpa.yaml
                    kubectl apply -f k8s/frontend-hpa.yaml
                    kubectl apply -f k8s/backend-pdb.yaml
                    kubectl apply -f k8s/frontend-pdb.yaml

                    kubectl set image deployment/backend \
                      backend="$ECR_REGISTRY/$BACKEND_REPO:$BUILD_NUMBER" -n blogapp

                    kubectl set image deployment/frontend \
                      frontend="$ECR_REGISTRY/$FRONTEND_REPO:$BUILD_NUMBER" -n blogapp

                    kubectl rollout status deployment/backend -n blogapp --timeout=180s
                    kubectl rollout status deployment/frontend -n blogapp --timeout=180s
                '''
            }
        }

        stage('Application Smoke Test') {
            steps {
                sh '''
                    kubectl port-forward -n blogapp svc/frontend-service 18081:8080 \
                      > /tmp/blogreact-jenkins-port-forward.log 2>&1 &
                    PF_PID=$!
                    trap 'kill $PF_PID 2>/dev/null || true' EXIT

                    for i in $(seq 1 30); do
                        if curl -fsS http://127.0.0.1:18081/api/posts \
                           -o /tmp/blogreact-smoke.json; then
                            cat /tmp/blogreact-smoke.json
                            echo "BlogReact API smoke test passed"
                            exit 0
                        fi
                        sleep 2
                    done

                    cat /tmp/blogreact-jenkins-port-forward.log
                    echo "BlogReact API smoke test failed"
                    exit 1
                '''
            }
        }
    }

    post {
        always {
            echo 'BlogReact EKS CI/CD pipeline finished.'
            deleteDir()
        }
    }
}

