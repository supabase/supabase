# Source in Git Bash to point the AWS CLI at aws-mock:   . aws-mock/mock-env.sh
#
# Stops unless the account is the mock's (000000000000), so nothing can reach real AWS.

port="${AWS_MOCK_PORT:-4566}"

# Mock only: never real credentials or a profile.
unset AWS_PROFILE AWS_DEFAULT_PROFILE AWS_SESSION_TOKEN AWS_WEB_IDENTITY_TOKEN_FILE AWS_ROLE_ARN \
  AWS_CONTAINER_CREDENTIALS_RELATIVE_URI AWS_CONTAINER_CREDENTIALS_FULL_URI AWS_CA_BUNDLE
# A service-specific endpoint (AWS_ENDPOINT_URL_STS, _GAMELIFT, ...) overrides AWS_ENDPOINT_URL, so
# without this the STS check could reach the mock while other commands went elsewhere.
for var in $(env | sed -n 's/^\(AWS_ENDPOINT_URL_[A-Za-z0-9_]*\)=.*/\1/p'); do unset "$var"; done
unset AWS_IGNORE_CONFIGURED_ENDPOINT_URLS
export AWS_ENDPOINT_URL="http://127.0.0.1:$port"
export AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test
export AWS_REGION="${AWS_REGION:-us-east-1}" AWS_DEFAULT_REGION="${AWS_REGION:-us-east-1}"
export AWS_EC2_METADATA_DISABLED=true AWS_PAGER=""

account=$(aws sts get-caller-identity --query Account --output text 2>/dev/null)
if [ "$account" != "000000000000" ]; then
  echo "aws-mock isn't answering on $AWS_ENDPOINT_URL (account: ${account:-none}). Start it first." >&2
  return 1 2>/dev/null || exit 1
fi
echo "AWS CLI -> aws-mock at $AWS_ENDPOINT_URL"
