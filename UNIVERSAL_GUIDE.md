# Universal Development Guidelines

Universal code style, patterns, and AI prompt engineering guidelines applicable to any TypeScript/Node.js project.

## Code Style & Conventions

### Naming Conventions

- **Server/DB variables**: `snake_case` (e.g., `user_id`, `deal_offer`)
- **Functions/methods**: `camelCase` (e.g., `getUserById`)
- **Types/classes**: `PascalCase` (e.g., `UserProfile`)
- **Constants**: `SCREAMING_SNAKE_CASE` (e.g., `MAX_RETRIES`)

### Required Patterns

#### Object Destructuring
Always use object destructuring with shorthand syntax:

```typescript
// ✅ Correct
const { user_id, email } = payload
sendEmail({ user_id, email })

// ❌ Avoid
sendEmail({ user_id: payload.user_id, email: payload.email })
```

#### Template Literals
Use template literals for string concatenation:

```typescript
// ✅ Correct
const message = `User ID: ${user_id}, Email: ${email}`

// ❌ Avoid
const message = 'User ID: ' + user_id + ', Email: ' + email
```

#### Empty Line Before Return
Always add one empty line before return statements:

```typescript
const getUser = () => {
  const user = db_client.getUser()

  return user
}
```

#### Multiple Equality Checks
Use array includes instead of multiple OR conditions:

```typescript
// ✅ Correct
if (['slots', 'book_answer', 'suggest_another_date'].includes(message.name)) {
  // ...
}

// ❌ Avoid
if (message.name === 'slots' || message.name === 'book_answer' || message.name === 'suggest_another_date') {
  // ...
}
```

#### Functional Programming Approach
Avoid `let` and `for` loops, use `const`, `map()`, `filter()`, `reduce()`:

```typescript
// ✅ Correct
const activeUsers = users.filter(user => user.is_active)
const userIds = activeUsers.map(user => user.id)

// ❌ Avoid
let activeUsers = []
for (let i = 0; i < users.length; i++) {
  if (users[i].is_active) {
    activeUsers.push(users[i])
  }
}
```

### Quick Fail Philosophy

No `try/catch` or error handling - let invalid data break the application immediately:

```typescript
// ✅ Correct
const process = (user) => {
  const result = user.id + user.name

  return result
}

// ❌ Avoid
const process = (user) => {
  try {
    if (!user || !user.id) {
      return null
    }
    const result = user.id + user.name
    return result
  } catch (error) {
    console.error(error)
    return null
  }
}
```

Philosophy: If data is invalid, the application should break immediately rather than silently handle errors. This makes bugs visible and forces proper data validation at system boundaries.

## Prompt Engineering Guidelines

### Minimal Changes
При изменениях промпта стараться изменить как можно меньше для получения правильного результата.

### Avoid Strong Emphasis Words
Избегать сильных слов по типу "critical", которые могут сместить на себя внимание с других команд.

### Declarative Style
Все промпты должны быть написаны в декларативном стиле с упором на то, какой должен быть результат без императивных инструкций:

```
✅ Correct:
"The response contains user name and email formatted as markdown"

❌ Avoid:
"You must extract the user name. Then you need to get the email. Format it as markdown."
```

### Maximum 5 Examples
В промпте должно быть не больше 5 примеров.

### Quick Fail in Prompts
Все должно быть написано по методологии quick fail - когда добавляешь проверку на null и подобные вещи, надо подумать, а может ли быть кейс, где этот объект null и программа не должна ломаться или нет?

## Git Commit Standards

Use clear conventional commit prefixes:

- `feat:` - new feature
- `fix:` - bug fix
- `refactor:` - non-breaking cleanup
- `chore:` - tooling updates
- `test:` - tests

Examples:
```
feat: add user authentication
fix: resolve memory leak in agent loop
refactor: simplify state management
```

## Code Formatting

### Break Lines

**Between Imports and First Function:**
Always leave 1 empty line after all imports before defining any function or logic.

```typescript
import { getUser } from './services/user'
import { db_client } from './db/client'

const getData = () => { ... }
```

**Between Functions (Root-Level):**
Always leave 1 empty line between all top-level functions in a file.

```typescript
const getUser = () => { ... }

const saveUser = () => { ... }
```

### Object Return Rule

When returning an object composed from existing variables, ensure the variable names match the object keys for clean destructuring:

```typescript
// ✅ Good Example
const user_id = 'abc123'
const email = 'test@example.com'

return {
  user_id,
  email,
}

// Usage side remains simple
const { user_id, email } = getUser()
```

```typescript
// ❌ Bad Example
const user_id = 'abc123'
const email = 'test@example.com'

return {
  id: user_id,
  mail: email,
}

// Usage side must now destructure manually
const { id: user_id, mail: email } = getUser()
```

### Avoid Redundant Naming

Do not include type information or redundant context in variable names:

```typescript
// ✅ Good Examples
const data = await fetchData()
const message = message.body
const result = await service()

// ❌ Bad Examples
const dataPromise = await fetchData()
const message_text = message.body
const responseData = await service()
```

Rule: Don't describe the type in variable names - the context is already clear from the code structure and type system.

## TypeScript Best Practices

### Use Strict Mode
Always enable strict mode in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true
  }
}
```

### Type Everything
Avoid `any`, use proper types or `unknown`:

```typescript
// ✅ Correct
const parseData = (input: unknown): ParsedData => {
  // type guard here
}

// ❌ Avoid
const parseData = (input: any) => {
  // ...
}
```

### Prefer Interfaces for Objects
Use interfaces for object shapes:

```typescript
// ✅ Correct
interface User {
  user_id: string
  email: string
}

// Also acceptable for unions
type Status = 'active' | 'inactive'
```

## Async/Await Best Practices

### Always Use async/await
Prefer async/await over `.then()` chains:

```typescript
// ✅ Correct
const getData = async () => {
  const user = await getUser()
  const profile = await getProfile(user.id)

  return profile
}

// ❌ Avoid
const getData = () => {
  return getUser()
    .then(user => getProfile(user.id))
    .then(profile => profile)
}
```

### Parallel Execution
Use `Promise.all` for independent async operations:

```typescript
// ✅ Correct
const [user, settings, stats] = await Promise.all([
  getUser(),
  getSettings(),
  getStats(),
])

// ❌ Avoid (sequential, slower)
const user = await getUser()
const settings = await getSettings()
const stats = await getStats()
```

## Summary

Key principles:
1. **Functional programming** - immutability, pure functions, no side effects
2. **Quick fail** - no error handling, let invalid data break immediately
3. **Declarative style** - describe what you want, not how to get it
4. **Type safety** - use TypeScript strictly
5. **Consistent naming** - snake_case for data, camelCase for functions
6. **Clean code** - destructuring, template literals, one line before return

These guidelines ensure code is predictable, maintainable, and easy to debug.
