# BlogReact — AWS EKS DevOps CI/CD Project

A three-tier blog application deployed on **Amazon Elastic Kubernetes Service (EKS)** using an automated Jenkins CI/CD pipeline.

The project demonstrates containerization, automated testing, code quality analysis, vulnerability scanning, container image management, Kubernetes deployments, autoscaling, and monitoring.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, Nginx |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Containers | Docker |
| CI/CD | Jenkins |
| Cloud | AWS |
| Kubernetes | Amazon EKS |
| Container Registry | Amazon ECR |
| Code Quality | SonarQube Cloud |
| Security Scanning | Trivy |
| Monitoring | Prometheus, Grafana |
| Infrastructure | Terraform |
| Version Control | Git, GitHub |

## Architecture

```text
                         Users
                           |
                           v
                 AWS Load Balancer
                           |
                           v
                 Frontend Service
                           |
                    React Frontend
                           |
                           v
                  Backend Service
                           |
                    Express API
                           |
                           v
                    MySQL Database
                           |
                       EBS gp3

             Amazon EKS Kubernetes Cluster
             --------------------------------
             Frontend Deployment (2 replicas)
             Backend Deployment  (2 replicas)
             MySQL StatefulSet
             Horizontal Pod Autoscaler
             Pod Disruption Budgets
             Network Policies
             --------------------------------

Monitoring:
Prometheus + Grafana

CI/CD:
GitHub -> Jenkins -> Tests -> SonarQube Cloud
       -> Docker Build -> Trivy Scan -> Amazon ECR
       -> Amazon EKS Deployment -> API Smoke Test
```

## CI/CD Pipeline

The Jenkins pipeline automates the application delivery process.

| Stage | Description |
|---|---|
| Checkout | Retrieves the source code from GitHub |
| Verify AWS Access | Validates AWS credentials and EKS connectivity |
| Backend Tests and Lint | Runs backend automated tests and linting |
| Frontend Lint and Build | Runs frontend linting and production build |
| SonarQube Cloud Analysis | Performs static code analysis and enforces the Quality Gate |
| Build ECR Images | Builds versioned backend and frontend Docker images |
| Trivy Security Scan | Scans images for unfixed HIGH and CRITICAL vulnerabilities |
| Push Images to ECR | Pushes scanned images to Amazon Elastic Container Registry |
| Deploy to Amazon EKS | Updates Kubernetes deployments and verifies rollout |
| Application Smoke Test | Checks the application API after deployment |

Docker image tags use the Jenkins build number to identify each pipeline release.

## AWS Infrastructure

The project uses AWS resources in the `ap-south-1` region.

- Amazon EKS for Kubernetes orchestration.
- Amazon EC2 for hosting Jenkins.
- Amazon ECR for storing container images.
- AWS Elastic Load Balancing for application access.
- Amazon EBS gp3 persistent storage for MySQL.
- IAM permissions for AWS and Kubernetes access.
- Terraform for infrastructure provisioning.

## Kubernetes Features

- Frontend and backend Deployments.
- MySQL StatefulSet.
- Kubernetes Services.
- Persistent Volume Claim for database storage.
- Horizontal Pod Autoscaler (HPA).
- Pod Disruption Budgets (PDB).
- Network Policies.
- Kubernetes Secrets and ConfigMaps.
- Rolling deployment updates and rollout verification.

## Monitoring and Observability

Prometheus and Grafana are deployed in the EKS environment.

Monitoring capabilities include:

- Application metrics exposed through the backend `/metrics` endpoint.
- Prometheus metrics collection.
- Cluster and node monitoring.
- Grafana dashboards for infrastructure and Kubernetes metrics.
- HPA metrics visibility.

## Security and Code Quality

**SonarQube Cloud**
- Static code analysis.
- Code quality reporting.
- Quality Gate enforcement in Jenkins.

**Trivy**
- Container image vulnerability scanning.
- Pipeline failure for unfixed HIGH and CRITICAL findings.

**AWS IAM and Kubernetes**
- AWS identity-based access.
- Kubernetes Secrets for sensitive application configuration.
- Network policies for restricting database traffic.

## Repository Structure

```text
BlogReact-DevOps-Project/
|
|-- backend/
|-- frontend/
|-- database/
|-- k8s/
|-- evidence/
|-- terraform/
|-- Jenkinsfile
|-- sonar-project.properties
|-- docker-compose.yml
|-- README.md
```

## Running Locally

Docker Compose can be used to run the application locally.

```bash
docker compose up --build
```

Check the frontend and backend endpoints using the ports configured in `docker-compose.yml`.

## Project Evidence

Screenshots demonstrating the implementation are available in the `evidence/` directory.

Evidence includes:

- Backend automated tests.
- Frontend build and security checks.
- Jenkins CI/CD pipeline success.
- SonarQube Cloud Quality Gate.
- EKS application deployment.
- Live BlogReact application.
- Kubernetes HPA metrics.
- Prometheus targets and application metrics.
- Grafana cluster and node dashboards.

## Deployment Results

The Jenkins pipeline successfully completed:

- Backend tests and linting.
- Frontend linting and production build.
- SonarQube Cloud Quality Gate.
- Docker image creation.
- Trivy vulnerability scans.
- ECR image publishing.
- Kubernetes deployment to Amazon EKS.
- Application API smoke testing.

## Author

**Mahalty Mehboob Hasan**

GitHub: https://github.com/Mahalty-hasan

Project Repository: https://github.com/Mahalty-hasan/BlogReact-DevOps-Project

---

*This project was developed as a DevOps learning project to demonstrate an end-to-end AWS Kubernetes CI/CD workflow.*