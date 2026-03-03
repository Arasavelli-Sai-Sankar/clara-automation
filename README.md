## Engineering Considerations

- Implemented idempotent processing (prevents duplicate version creation)
- Structured JSON schema aligned with production onboarding needs
- Field-level change tracking between v1 and v2
- Safe fallback for missing transcript data
- Batch processing for multiple accounts