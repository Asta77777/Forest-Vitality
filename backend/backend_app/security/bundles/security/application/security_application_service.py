class SecurityApplicationService:
    def __init__(self, token_validator, token_mapper):
        self.token_validator = token_validator
        self.token_mapper = token_mapper

    def authenticate(self, token: str):
        claims = self.token_validator.validate(token)
        return self.token_mapper.to_principal(claims)
