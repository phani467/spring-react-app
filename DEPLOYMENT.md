# Deployment to MicroK8s

This repository is prepared for deployment to a MicroK8s cluster on your Ubuntu server.

## 1. Prerequisites on the server

- Install or confirm MicroK8s is running.
- Enable the required addons:

```bash
microk8s enable dns ingress hostpath-storage
```

- If you want to use a registry hosted by MicroK8s instead of Docker Hub or another registry:

```bash
microk8s enable registry
```

## 2. Choose how Kubernetes will get your images

Option A: Push to a registry

- Update the image names in:
  - `k8s/backend-deployment.yaml`
  - `k8s/frontend-deployment.yaml`
- Replace `registry.example.com` with your real registry host.

Option B: Import local images directly into MicroK8s

```bash
docker save spring-react-app-backend:latest | microk8s ctr image import -
docker save spring-react-app-frontend:latest | microk8s ctr image import -
```

If you use direct image import, update the deployment image names to match the imported names.

## 3. Configure the application

- Edit `k8s/backend-secret.yaml` with your real PostgreSQL connection details.
- Edit `k8s/ingress.yaml` and replace `app.example.com` with your real domain.
- If you plan to terminate TLS at the ingress, create the `spring-react-tls` secret or install cert-manager and issue a certificate.

## 4. Point your domain to the server

- Create an `A` record for your domain pointing to the public IP of the Ubuntu server.
- Confirm that port 80, and port 443 if using TLS, are open to the server.

## 5. Deploy to Kubernetes

```bash
microk8s kubectl apply -f k8s
microk8s kubectl get all -n spring-react-app
microk8s kubectl get ingress -n spring-react-app
```

## 6. Validate the rollout

```bash
microk8s kubectl rollout status deployment/backend -n spring-react-app
microk8s kubectl rollout status deployment/frontend -n spring-react-app
microk8s kubectl get pods -n spring-react-app
```

## 7. Failure handling built into this setup

- Backend startup, readiness, and liveness probes use Spring Boot actuator health endpoints.
- Frontend readiness and liveness probes check the served app root.
- Resource requests and limits are set on both deployments.
- Services are internal `ClusterIP` services and only the ingress is exposed publicly.

## 8. Troubleshooting

```bash
microk8s kubectl describe pod -n spring-react-app <pod-name>
microk8s kubectl logs -n spring-react-app deployment/backend
microk8s kubectl logs -n spring-react-app deployment/frontend
microk8s kubectl describe ingress spring-react-ingress -n spring-react-app
```

If the frontend loads but API calls fail, check the backend secret values and confirm the database is reachable from the cluster.
