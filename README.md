# CloudMart | Static storefront on AWS

I built an Arabic storefront for the Nova 60 keyboard with HTML, CSS and JavaScript. I wanted visitors to browse the store over HTTPS while keeping the original files private. I also wanted to know when traffic spiked or requests failed.

**Verified results** · CloudFront served the store over HTTPS, S3 denied direct anonymous access, and two types of alarm reached my inbox.

[Architecture](#solution-architecture-diagram) · [AWS services](#aws-services) · [Implementation](#implementation) · [Testing](#testing-and-validation) · [Run locally](#run-locally) · [Key learnings](#key-learnings)

## Solution Architecture Diagram

![CloudMart solution architecture showing the HTTPS request path and the CloudWatch to SNS email alert path](assets/cloudmart-architecture.png)

**Content delivery.** CloudFront serves cached files at the edge. On a cache miss, it signs the request to the private S3 origin using Origin Access Control (OAC).

**Monitoring and notifications.** CloudFront publishes distribution metrics to CloudWatch. When the high-request alarm enters the `ALARM` state, CloudWatch sends a message to an SNS topic with a confirmed email subscriber.

## Project objectives

- Serve the storefront through a single HTTPS entry point.
- Keep the S3 bucket private and verify that anonymous requests fail.
- Monitor traffic, distinguish client and server errors, and verify email delivery.

## AWS services

| Service | Role in CloudMart | Scope |
| --- | --- | --- |
| <img src="assets/s3.png" width="38" alt=""> [Amazon S3](#amazon-s3) | Store the site files and product images | Ohio · `us-east-2` |
| <img src="assets/cloudfront.png" width="38" alt=""> [Amazon CloudFront](#amazon-cloudfront) | Deliver and cache content over HTTPS | Global |
| <img src="assets/cloudwatch.png" width="38" alt=""> [Amazon CloudWatch](#amazon-cloudwatch) | Track requests, error rates and origin latency | N. Virginia · `us-east-1` |
| <img src="assets/sns.png" width="38" alt=""> [Amazon SNS](#amazon-sns) | Deliver alarm notifications by email | N. Virginia · `us-east-1` |

## Implementation

### Amazon S3

I stored the HTML, CSS, JavaScript and product images in a private S3 bucket in Ohio (`us-east-2`).

![HTML, JavaScript, CSS and images in S3](screenshots/objects.png)

#### Security configuration

I disabled access control lists (ACLs) and kept all four Block Public Access settings enabled.

![Block all public access enabled](screenshots/public-access.png)

I tested the origin separately from the storefront. When I opened the unsigned S3 URL for `index.html`, S3 returned `AccessDenied`.

![S3 denied the direct request for index.html](screenshots/denied.png)

### Amazon CloudFront

I configured Origin Access Control (OAC) so CloudFront could sign requests to S3. The bucket policy granted the distribution permission to read the site files.

![Origin access control selected for the S3 origin](screenshots/origin.png)

I opened the same page through CloudFront over HTTPS. The storefront loaded while direct S3 access remained blocked.

![CloudMart storefront showing the Nova 60 keyboard and color options](screenshots/storefront.png)

#### Cache invalidation

After a stylesheet change, a cached copy can keep visitors from seeing the latest design. To target just that file, I submitted a cache invalidation for `/style.css`. CloudFront accepted the request and displayed `In progress`.

### Amazon CloudWatch

#### Monitoring and alert thresholds

I tracked request volume separately from error rates. A traffic spike can trigger the request alarm even when every response succeeds.

I reviewed CloudFront metrics in N. Virginia (`us-east-1`). Each alarm used one five-minute period.

| Metric | Statistic | Alarm threshold | Email observed |
| --- | --- | --- | --- |
| Requests | Sum | More than 20 requests | Yes |
| 4xxErrorRate | Average | Above 5% | Yes |
| 5xxErrorRate | Average | Above 1% | Unverified |

All three alarms showed `OK` with actions enabled when I captured the console view.

![CloudWatch alarm states and thresholds](screenshots/alarms.webp)

#### Error rates and origin latency

I compared 4xx, 5xx and total error rates on the same chart. A rise in 4xx errors would lead me to check requested paths and access permissions first. For 5xx errors, I would check CloudFront and origin responses.

![CloudFront error rates in CloudWatch](screenshots/errors.png)

CloudWatch and CloudFront showed a one-minute p99 origin latency of **433 ms** at 07:18 UTC on 21 December 2026. This measures origin response time for that interval. A visitor's full page load also includes browser and network activity.

![CloudWatch OriginLatency chart](screenshots/latency.png)

### Amazon SNS

I created the `CloudMart-Fai-Alerts` topic and confirmed my email subscription.

![Confirmed email subscription on the SNS topic](screenshots/subscription.png)

I configured `CloudMart-Fai-High-Requests` to send a notification to that topic when the alarm enters the `ALARM` state.

![CloudWatch action targeting CloudMart-Fai-Alerts](screenshots/action.webp)

On 22 December, I received separate email alerts for high request volume and high 4xx error rates.

![Inbox showing both CloudMart alarm emails](screenshots/email.webp)

## Testing and validation

| Test | Expected result | What I observed |
| --- | --- | --- |
| Open the CloudFront URL | The page loads over HTTPS | The storefront and product images loaded. |
| Request the same file directly from S3 | Anonymous access is blocked | S3 returned `AccessDenied`. |
| Add two keyboards at SAR 299 each | The cart totals SAR 598 | The cart showed two units and SAR 598. |
| Compare the same latency interval | Both dashboards agree | Both showed a p99 of 433 ms. |
| Check email delivery | Alarm notifications reach the subscriber | I received the high-request and 4xx alerts. I did not verify delivery for the 5xx alarm. |

## Run locally

Download or clone this repository and open `index.html` in a browser. Keep `images/`, `style.css` and `script.js` beside it. No AWS account or build step is required.

Select a keyboard color, add it to the cart and increase the quantity to two. The total should be SAR 598. The cart resets when you reload the page.

![Cart showing two keyboards and a total of SAR 598](screenshots/cart.png)

## Key learnings

- **Access control** — A working website alone cannot tell me whether the bucket is private. Testing the same object through two URLs verified both access paths.
- **Performance** — Origin latency describes requests that reach S3. To assess the visitor experience, I would also measure page load time in the browser.
- **Alerting** — An enabled alarm action shows how notifications are configured. The inbox provided separate evidence that the alerts arrived.

## Conclusion

I delivered CloudMart through CloudFront while keeping the S3 origin private. I verified the storefront, checked access to the underlying files and traced two CloudWatch alerts through to email. The request threshold of 20 per five minutes was for this lab. For a live store, I would tune it against normal traffic.

---

Personal project by [Fai-Dev1](https://github.com/Fai-Dev1) · [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/)
