# TODO: Update Skill Management to Combined Teach/Learn Cards

## Backend Changes

- [x] Update UserSkill model: Remove skill_type, add teach_title, teach_description, learn_title, learn_description
- [x] Update skillCards routes: Change validation and data handling for new teach/learn fields

## Frontend Changes

- [x] Update AddSkill form: Add fields for both teach and learn sections
- [x] Update MySkills page: Change to single combined card display with both sections
- [x] Update Listings page: Show both teach/learn info in cards

## Data Migration

- [x] Clear existing UserSkill data due to schema changes

## Testing

- [x] Test authentication: Register and login work correctly
- [x] Test skill creation: Can create skills with teach/learn fields
- [x] Test skill retrieval: Can fetch user's skills and public listings
- [ ] Test frontend UI: Verify forms and displays work correctly
- [ ] Test CRUD operations: Update and delete skills
