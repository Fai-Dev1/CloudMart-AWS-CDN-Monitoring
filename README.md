# CloudMart | AWS content delivery and monitoring

I deployed an Arabic storefront built with HTML, CSS, and JavaScript. Visitors could load the site over HTTPS through CloudFront while direct anonymous requests to S3 returned `AccessDenied`. I also verified that CloudWatch alarms for high traffic and 4xx errors reached my inbox through Amazon SNS.

![CloudMart storefront showing the Nova 60 keyboard and color options](screenshots/storefront.png)

## Run locally

Download or clone this repository and open `index.html` in a browser. Keep `images/`, `style.css` and `script.js` beside it. No AWS account or build step is required.

Select a keyboard color, add it to the cart and increase the quantity to two. The total should be SAR 598. The cart resets when you reload the page.

## Architecture

```mermaid
flowchart TD
    A[Browser] -->|HTTPS| B[Amazon CloudFront]
    B -->|Signed request on cache miss| C[Private S3 bucket]
    B -.->|Distribution metrics| D[Amazon CloudWatch]
    D -->|Alarm notification| E[Amazon SNS]
    E --> F[Email subscriber]
```

## Delivery and access control

I uploaded the site to S3 in Ohio (`us-east-2`), kept Block Public Access enabled and disabled ACLs. I configured CloudFront Origin Access Control (OAC) and granted the distribution permission to read objects through the bucket policy.

| Test | Observed result |
| --- | --- |
| Open the CloudFront URL over HTTPS | The storefront loaded. |
| Open the unsigned S3 URL for the same `index.html` | S3 returned `AccessDenied`. |
| Add two keyboards of the same color | The cart showed SAR 598 for two units at SAR 299 each. |
| Submit an invalidation for `/style.css` | CloudFront accepted the request and displayed `In progress`. |

<details>
<summary>View the S3 settings, CloudFront origin and access tests</summary>

**S3 objects**

![HTML, JavaScript, CSS and images in S3](screenshots/objects.png)

**Public access settings**

![Block all public access enabled](screenshots/public-access.png)

**CloudFront origin**

![Origin access control selected for the S3 origin](screenshots/origin.png)

**Direct access test**

![S3 denied the direct request for index.html](screenshots/denied.png)

**Cart test**

![Cart showing two keyboards and a total of SAR 598](screenshots/cart.png)

</details>

## CloudWatch monitoring

I reviewed CloudFront metrics in N. Virginia (`us-east-1`). Each alarm used one five-minute period.

| Metric | Statistic | Alarm threshold | Email observed |
| --- | --- | --- | --- |
| Requests | Sum | More than 20 requests | Yes |
| 4xxErrorRate | Average | Above 5% | Yes |
| 5xxErrorRate | Average | Above 1% | Unverified |

All three alarms showed `OK` with actions enabled when I captured the console view.

![CloudWatch alarm states and thresholds](screenshots/alarms.webp)

<details>
<summary>View error rates and origin latency</summary>

I compared 4xx, 5xx and total error rates on the same chart.

![CloudFront error rates in CloudWatch](screenshots/errors.png)

CloudWatch and CloudFront showed a one-minute p99 origin latency of **433 ms** at 07:18 UTC on 21 December 2026. This measures origin response time for that interval. A visitor's full page load also includes browser and network activity.

![CloudWatch OriginLatency chart](screenshots/latency.png)

</details>

## Email alert verification

I configured `CloudMart-Fai-High-Requests` to publish to the SNS topic `CloudMart-Fai-Alerts` when the alarm enters the `ALARM` state. I confirmed the email subscription and received separate notifications for high request volume and high 4xx error rates on 22 December.

![Inbox showing both CloudMart alarm emails](screenshots/email.webp)

<details>
<summary>View the alarm action and confirmed SNS subscription</summary>

![CloudWatch action targeting CloudMart-Fai-Alerts](screenshots/action.webp)

![Confirmed email subscription on the SNS topic](screenshots/subscription.png)

</details>

---

Personal project by [Fai-Dev1](https://github.com/Fai-Dev1)
