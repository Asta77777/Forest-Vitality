# setup_users.ps1
# Automates the creation of default users in Keycloak for the Forest Vitality project

# Ensure we are in the correct directory (infra) relative to the script
$ScriptPath = Split-Path -Parent $MyInvocation.MyCommand.Definition
if (Test-Path "$ScriptPath\infra") {
    Set-Location "$ScriptPath\infra"
    Write-Host "Changed directory to: $(Get-Location)"
}
else {
    Write-Error "Could not find 'infra' directory. Please run this script from the project root."
    exit 1
}

$KEYCLOAK_EXEC = "docker compose exec keycloak /opt/keycloak/bin/kcadm.sh"

Write-Host "Authenticating with Keycloak..."
Invoke-Expression "$KEYCLOAK_EXEC config credentials --server http://localhost:8080 --realm master --user admin --password admin"

# Function to create a user
function Create-User {
    param (
        [string]$username,
        [string]$password,
        [string]$role,
        [string]$email,
        [string]$firstName,
        [string]$lastName
    )
    
    Write-Host "Creating user: $username..."
    # Create User
    Invoke-Expression "$KEYCLOAK_EXEC create users -r geo-platform -s username=$username -s enabled=true -s email=$email -s firstName=$firstName -s lastName=$lastName -s emailVerified=true"
    
    # Set Password
    Invoke-Expression "$KEYCLOAK_EXEC set-password -r geo-platform --username $username --new-password $password"
    
    # Assign Role
    Invoke-Expression "$KEYCLOAK_EXEC add-roles -r geo-platform --uusername $username --rolename $role"
    
    Write-Host "User $username provisioned."
}

# Update Admin User
Write-Host "Updating Admin User profile..."
try {
    # Get Admin ID
    $userJson = Invoke-Expression "$KEYCLOAK_EXEC get users -r geo-platform -q username=adminuser --fields id"
    if ($userJson) {
        $adminId = ($userJson | ConvertFrom-Json)[0].id
        if ($adminId) {
            Invoke-Expression "$KEYCLOAK_EXEC update users/$adminId -r geo-platform -s email=admin@forest.com -s firstName=Admin -s lastName=User -s emailVerified=true"
            Write-Host "Admin user updated."
        }
    }
}
catch {
    Write-Host "Could not update admin user (might already be updated or connection failed)."
}

# Create Users
Create-User -username "forestanalyzer" -password "forest123" -role "forest_analyst" -email "analyst@forest.com" -firstName "Forest" -lastName "Analyzer"
Create-User -username "datauser" -password "data123" -role "data_manager" -email "data@forest.com" -firstName "Data" -lastName "Manager"
Create-User -username "viewuser" -password "view123" -role "viewer" -email "viewer@forest.com" -firstName "View" -lastName "User"

Write-Host "All users Provisioned successfully! 🚀"
