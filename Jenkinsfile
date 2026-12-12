pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '15'))
        timeout(time: 30, unit: 'MINUTES')
    }

    parameters {
        choice(
            name: 'REGISTRY_TYPE',
            choices: ['ecr', 'dockerhub'],
            description: 'Target container registry (AWS ECR or Docker Hub)'
        )
        string(
            name: 'AWS_REGION',
            defaultValue: 'us-east-1',
            description: 'AWS region for ECR'
        )
        string(
            name: 'ECR_REGISTRY',
            defaultValue: '123456789012.dkr.ecr.us-east-1.amazonaws.com',
            description: 'AWS ECR registry URL (override via Jenkins job config)'
        )
        string(
            name: 'DOCKERHUB_REPO',
            defaultValue: 'your-dockerhub-user/b2b-oms',
            description: 'Docker Hub repository name when REGISTRY_TYPE=dockerhub'
        )
        choice(
            name: 'TRIVY_SEVERITY',
            choices: ['HIGH,CRITICAL', 'CRITICAL', 'MEDIUM,HIGH,CRITICAL'],
            description: 'Vulnerability severities to report in Trivy scan'
        )
        booleanParam(
            name: 'TRIVY_BLOCK_ON_VULN',
            defaultValue: false,
            description: 'Fail the build if Trivy finds vulnerabilities matching TRIVY_SEVERITY'
        )
        choice(
            name: 'DEPLOY_TARGET',
            choices: ['k8s', 'compose'],
            description: 'Staging deployment method (Kubernetes or EC2 Docker Compose)'
        )
    }

    environment {
        APP_NAME        = 'b2b-oms'
        IMAGE_REPO      = 'b2b-oms'
        NODE_ENV        = 'test'
        K8S_NAMESPACE   = 'b2b-oms'
        JUNIT_REPORT_PATH = 'junit.xml'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                script {
                    env.GIT_COMMIT_SHORT = sh(
                        script: 'git rev-parse --short HEAD',
                        returnStdout: true
                    ).trim()
                    env.LOCAL_IMAGE_SHA    = "${env.IMAGE_REPO}:${env.GIT_COMMIT_SHORT}"
                    env.LOCAL_IMAGE_LATEST = "${env.IMAGE_REPO}:latest"
                }
                echo "Checked out commit ${env.GIT_COMMIT_SHORT}"
            }
        }

        stage('Install & Lint / Unit Tests') {
            steps {
                sh '''
                    set -euo pipefail
                    npm ci
                    npm run lint
                    npm run test:ci
                '''
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'junit.xml'
                }
            }
        }

        stage('Build Docker Image') {
            steps {
                sh """
                    set -euo pipefail
                    docker build \
                      --tag "${env.LOCAL_IMAGE_SHA}" \
                      --tag "${env.LOCAL_IMAGE_LATEST}" \
                      .
                """
            }
        }

        stage('Container Security Scan') {
            steps {
                script {
                    def exitCode = params.TRIVY_BLOCK_ON_VULN ? '1' : '0'
                    sh """
                        set -euo pipefail
                        trivy image \
                          --severity "${params.TRIVY_SEVERITY}" \
                          --ignore-unfixed \
                          --exit-code "${exitCode}" \
                          --format table \
                          "${env.LOCAL_IMAGE_SHA}"
                        trivy image \
                          --severity "${params.TRIVY_SEVERITY}" \
                          --ignore-unfixed \
                          --exit-code 0 \
                          --format json \
                          --output trivy-report.json \
                          "${env.LOCAL_IMAGE_SHA}"
                    """
                }
            }
            post {
                always {
                    archiveArtifacts artifacts: 'trivy-report.json', allowEmptyArchive: true
                }
            }
        }

        stage('Push to Registry') {
            steps {
                script {
                    if (params.REGISTRY_TYPE == 'ecr') {
                        withCredentials([[
                            $class: 'AmazonWebServicesCredentialsBinding',
                            credentialsId: 'aws-ecr-credentials',
                            accessKeyVariable: 'AWS_ACCESS_KEY_ID',
                            secretKeyVariable: 'AWS_SECRET_ACCESS_KEY'
                        ]]) {
                            env.REMOTE_IMAGE_SHA    = "${params.ECR_REGISTRY}/${env.IMAGE_REPO}:${env.GIT_COMMIT_SHORT}"
                            env.REMOTE_IMAGE_LATEST = "${params.ECR_REGISTRY}/${env.IMAGE_REPO}:latest"
                            sh """
                                set -euo pipefail
                                aws ecr get-login-password --region "${params.AWS_REGION}" \
                                  | docker login --username AWS --password-stdin "${params.ECR_REGISTRY}"
                                docker tag "${env.LOCAL_IMAGE_SHA}" "${env.REMOTE_IMAGE_SHA}"
                                docker tag "${env.LOCAL_IMAGE_LATEST}" "${env.REMOTE_IMAGE_LATEST}"
                                docker push "${env.REMOTE_IMAGE_SHA}"
                                docker push "${env.REMOTE_IMAGE_LATEST}"
                            """
                        }
                    } else {
                        withCredentials([usernamePassword(
                            credentialsId: 'dockerhub-credentials',
                            usernameVariable: 'DOCKERHUB_USER',
                            passwordVariable: 'DOCKERHUB_PASS'
                        )]) {
                            env.REMOTE_IMAGE_SHA    = "${params.DOCKERHUB_REPO}:${env.GIT_COMMIT_SHORT}"
                            env.REMOTE_IMAGE_LATEST = "${params.DOCKERHUB_REPO}:latest"
                            sh """
                                set -euo pipefail
                                echo "\$DOCKERHUB_PASS" | docker login -u "\$DOCKERHUB_USER" --password-stdin
                                docker tag "${env.LOCAL_IMAGE_SHA}" "${env.REMOTE_IMAGE_SHA}"
                                docker tag "${env.LOCAL_IMAGE_LATEST}" "${env.REMOTE_IMAGE_LATEST}"
                                docker push "${env.REMOTE_IMAGE_SHA}"
                                docker push "${env.REMOTE_IMAGE_LATEST}"
                            """
                        }
                    }
                }
            }
        }

        stage('Deploy to Staging') {
            steps {
                script {
                    if (params.DEPLOY_TARGET == 'k8s') {
                        withCredentials([file(credentialsId: 'staging-kubeconfig', variable: 'KUBECONFIG')]) {
                            sh """
                                set -euo pipefail
                                chmod +x ci/deploy-staging.sh
                                DEPLOY_TARGET=k8s K8S_NAMESPACE="${env.K8S_NAMESPACE}" \
                                  ./ci/deploy-staging.sh "${env.REMOTE_IMAGE_SHA}"
                            """
                        }
                    } else {
                        sshagent(credentials: ['staging-ec2-ssh-key']) {
                            withCredentials([string(credentialsId: 'staging-ec2-host', variable: 'STAGING_HOST')]) {
                                sh """
                                    set -euo pipefail
                                    chmod +x ci/deploy-staging.sh
                                    DEPLOY_TARGET=compose STAGING_HOST="\$STAGING_HOST" \
                                      ./ci/deploy-staging.sh "${env.REMOTE_IMAGE_SHA}"
                                """
                            }
                        }
                    }
                }
            }
        }
    }

    post {
        always {
            echo 'Cleaning up local Docker images and Jenkins workspace...'
            sh '''
                docker rmi -f "${LOCAL_IMAGE_SHA}" "${LOCAL_IMAGE_LATEST}" 2>/dev/null || true
                docker system prune -f --filter "until=24h" || true
            '''
            cleanWs()
        }
        success {
            echo "[SUCCESS] Pipeline passed for ${env.APP_NAME} (${env.GIT_COMMIT_SHORT}) -> deployed to staging (${params.DEPLOY_TARGET})."
            // Optional: slackSend(color: 'good', message: "SUCCESS: ${env.JOB_NAME} #${env.BUILD_NUMBER} (${env.GIT_COMMIT_SHORT})")
        }
        failure {
            echo "[FAILURE] Pipeline failed for ${env.APP_NAME} build #${env.BUILD_NUMBER}. Check console logs and Trivy/JUnit reports."
            // Optional: slackSend(color: 'danger', message: "FAILED: ${env.JOB_NAME} #${env.BUILD_NUMBER} (${env.BUILD_URL})")
        }
    }
}
