# AWS S3 + CloudFront deploy (static SPA)

This project is a Vite SPA (`BrowserRouter`). Deep links like `/festivals/...` must resolve to `index.html`.

## Prereqs
- AWS CLI v2 installed (`aws --version`)
- Authenticated session (`aws login` or configured credentials)
- Built site: `npm run build` (outputs `dist/`)

Set variables (PowerShell):

```powershell
$Bucket = "your-bucket-name"          # globally unique
$Region = "eu-west-1"                 # pick your region
$Profile = ""                         # optional: "--profile your-profile"
```

## 1) Create a private S3 bucket

```powershell
aws s3api create-bucket --bucket $Bucket --region $Region --create-bucket-configuration LocationConstraint=$Region
aws s3api put-public-access-block --bucket $Bucket --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

> For `us-east-1`, omit `--create-bucket-configuration`.

## 2) Create CloudFront Origin Access Control (OAC)

Console (easiest): CloudFront > Origin access > Create control setting (type: S3, sign requests).

Or CLI:

```powershell
aws cloudfront create-origin-access-control --origin-access-control-config '{
  "Name":"spanish-festivals-oac",
  "Description":"OAC for spanish-festivals",
  "SigningProtocol":"sigv4",
  "SigningBehavior":"always",
  "OriginAccessControlOriginType":"s3"
}'
```

Note the returned `Id`.

## 3) Create CloudFront distribution

Recommended settings:
- Origin: `$Bucket.s3.$Region.amazonaws.com` (S3 REST endpoint, **not** website endpoint)
- Origin access: OAC created above
- Viewer protocol policy: Redirect HTTP to HTTPS
- Default root object: `index.html`
- Compress: on

SPA deep-link fallback (required for BrowserRouter): add custom error responses:
- 403 -> `/index.html`, response code `200`
- 404 -> `/index.html`, response code `200`

This can be set in Console: Distribution > Error pages > Create custom error response.

## 4) Allow CloudFront to read the bucket

After creating the distribution, attach a bucket policy (replace placeholders):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowCloudFrontRead",
      "Effect": "Allow",
      "Principal": { "Service": "cloudfront.amazonaws.com" },
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR_BUCKET/*",
      "Condition": {
        "StringEquals": {
          "AWS:SourceArn": "arn:aws:cloudfront::YOUR_ACCOUNT_ID:distribution/YOUR_DISTRIBUTION_ID"
        }
      }
    }
  ]
}
```

Apply:

```powershell
aws s3api put-bucket-policy --bucket $Bucket --policy file://deploy/aws/bucket-policy.json
```

## 5) Upload build

Cache hashed assets aggressively; keep `index.html` no-cache:

```powershell
npm run build
aws s3 sync dist "s3://$Bucket" --delete --cache-control "public,max-age=31536000,immutable" --exclude "index.html"
aws s3 cp dist/index.html "s3://$Bucket/index.html" --cache-control "no-cache,no-store,must-revalidate" --content-type "text/html"
```

## 6) Invalidate CloudFront cache (on deploy)

```powershell
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
```

## 7) Verify

- Open the CloudFront domain (`https://dxxxxx.cloudfront.net`)
- Test a deep link directly (e.g. `/festivals/primavera-sound`) — should load, not 403/404.
- Confirm HTTP redirects to HTTPS.

## Notes / gotchas
- Use the S3 **REST** origin (`bucket.s3.region.amazonaws.com`) with OAC, not the S3 static website endpoint.
- SPA fallback is required because this app uses `BrowserRouter` (clean URLs).
- If you add a custom domain later: request an ACM certificate in **us-east-1** for CloudFront, add alternate domain name (CNAME) + cert, then point DNS (Route 53/other) to the distribution.
- `dist/` assets are content-hashed by Vite, so long cache + invalidating `index.html` is enough for most deploys.
