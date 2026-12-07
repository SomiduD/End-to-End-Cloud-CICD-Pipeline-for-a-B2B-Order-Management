# -----------------------------------------------------------------------------
# Remote State Backend Template (Amazon S3 + DynamoDB State Locking)
# -----------------------------------------------------------------------------
# Kept commented so local `terraform init -backend=false && terraform validate`
# works out of the box without requiring AWS credentials.
#
# To enable remote state in AWS:
#   1. Create an encrypted, versioned S3 bucket:
#        aws s3api create-bucket --bucket b2b-oms-tfstate-<account-id> --region us-east-1
#        aws s3api put-bucket-versioning --bucket b2b-oms-tfstate-<account-id> --versioning-configuration Status=Enabled
#   2. Create a DynamoDB table with partition key `LockID` (String):
#        aws dynamodb create-table --table-name b2b-oms-tfstate-locks \
#          --attribute-definitions AttributeName=LockID,AttributeType=S \
#          --key-schema AttributeName=LockID,KeyType=HASH \
#          --billing-mode PAY_PER_REQUEST --region us-east-1
#   3. Uncomment the block below, replace `<account-id>`, and run `terraform init -migrate-state`.
#
# terraform {
#   backend "s3" {
#     bucket         = "b2b-oms-tfstate-<account-id>"
#     key            = "staging/terraform.tfstate"
#     region         = "us-east-1"
#     dynamodb_table = "b2b-oms-tfstate-locks"
#     encrypt        = true
#   }
# }
