# CloudMart | AWS content delivery and monitoring

I deployed an Arabic storefront built with HTML, CSS, and JavaScript. Visitors could load the site over HTTPS through CloudFront while direct anonymous requests to S3 returned `AccessDenied`. I also verified that CloudWatch alarms for high traffic and 4xx errors reached my inbox through Amazon SNS.

[Amazon S3](#amazon-s3) · [Amazon CloudFront](#amazon-cloudfront) · [Amazon CloudWatch](#amazon-cloudwatch) · [Amazon SNS](#amazon-sns)

## Architecture

```mermaid
flowchart TD
    A[Browser] -->|HTTPS| B[Amazon CloudFront]
    B -->|Signed request on cache miss| C[Private S3 bucket]
    B -.->|Distribution metrics| D[Amazon CloudWatch]
    D -->|Alarm notification| E[Amazon SNS]
    E --> F[Email subscriber]
```

## Amazon S3

I stored the HTML, CSS, JavaScript and product images in a private S3 bucket in Ohio (`us-east-2`).

![HTML, JavaScript, CSS and images in S3](screenshots/objects.png)

I disabled ACLs and kept all four Block Public Access settings enabled.

![Block all public access enabled](screenshots/public-access.png)

When I opened the unsigned S3 URL for `index.html`, S3 returned `AccessDenied`.

![S3 denied the direct request for index.html](screenshots/denied.png)

## Amazon CloudFront

I configured Origin Access Control (OAC) so CloudFront could sign requests to S3. The bucket policy granted the distribution permission to read the site files.

![Origin access control selected for the S3 origin](screenshots/origin.png)

I opened the same page through CloudFront over HTTPS. The storefront loaded while direct S3 access remained blocked.

![CloudMart storefront showing the Nova 60 keyboard and color options](screenshots/storefront.png)

I also submitted a cache invalidation for `/style.css`. CloudFront accepted the request and displayed `In progress`.

## Amazon CloudWatch

I reviewed CloudFront metrics in N. Virginia (`us-east-1`). Each alarm used one five-minute period.

| Metric | Statistic | Alarm threshold | Email observed |
| --- | --- | --- | --- |
| Requests | Sum | More than 20 requests | Yes |
| 4xxErrorRate | Average | Above 5% | Yes |
| 5xxErrorRate | Average | Above 1% | Unverified |

All three alarms showed `OK` with actions enabled when I captured the console view.

![CloudWatch alarm states and thresholds](screenshots/alarms.webp)

### Error rates and origin latency

I compared 4xx, 5xx and total error rates on the same chart.

![CloudFront error rates in CloudWatch](screenshots/errors.png)

CloudWatch and CloudFront showed a one-minute p99 origin latency of **433 ms** at 07:18 UTC on 21 December 2026. This measures origin response time for that interval. A visitor's full page load also includes browser and network activity.

![CloudWatch OriginLatency chart](screenshots/latency.png)

## Amazon SNS

I created the `CloudMart-Fai-Alerts` topic and confirmed my email subscription.

![Confirmed email subscription on the SNS topic](screenshots/subscription.png)

I configured `CloudMart-Fai-High-Requests` to send a notification to that topic when the alarm enters the `ALARM` state.

![CloudWatch action targeting CloudMart-Fai-Alerts](screenshots/action.webp)

On 22 December, I received separate email alerts for high request volume and high 4xx error rates.

![Inbox showing both CloudMart alarm emails](screenshots/email.webp)

## Run locally

Download or clone this repository and open `index.html` in a browser. Keep `images/`, `style.css` and `script.js` beside it. No AWS account or build step is required.

Select a keyboard color, add it to the cart and increase the quantity to two. The total should be SAR 598. The cart resets when you reload the page.

![Cart showing two keyboards and a total of SAR 598](screenshots/cart.png)

---

Personal project by [Fai-Dev1](https://github.com/Fai-Dev1)
