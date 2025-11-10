# Claude Agent Instructions for AI Startup Platform

## Quick Start for AI Agents

If you're an AI agent picking up this project, here's how to get oriented quickly:

### 1. First Things First
```bash
# Read project context
cat .claude/project-context.md

# Check current state
git status
git log --oneline -10

# Review recent changes
git diff HEAD~5
```

### 2. Understanding Current State

**Project Phase:** Foundation complete, feature development ongoing

**What Works:**
- ✅ Backend API with all core endpoints
- ✅ Database schema and migrations
- ✅ AI integration with Anthropic Claude
- ✅ Authentication and authorization
- ✅ Basic frontend (landing, auth pages, dashboard shell)
- ✅ AWS infrastructure templates
- ✅ CI/CD pipelines for all environments
- ✅ Local development environment

**What Needs Work:**
- Frontend UI for cap table, business plans, exit strategies
- AI chat interface
- Notes and collaboration UI
- Team management interface
- Comprehensive testing
- Advanced analytics

### 3. Common Tasks

#### Adding a New API Endpoint

```typescript
// 1. Add service method (backend/src/services/)
export class MyService {
  async doSomething(data: MyData): Promise<Result> {
    // Business logic here
    return await prisma.model.create({ data });
  }
}

// 2. Add controller (backend/src/controllers/)
export const myController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await myService.doSomething(req.body);
    res.status(200).json({ status: 'success', data: result });
  } catch (error) {
    next(error);
  }
};

// 3. Add route (backend/src/routes/)
router.post('/my-endpoint',
  [body('field').notEmpty(), validate],
  myController
);

// 4. Export route in server.ts
app.use(`${API_PREFIX}/my-resource`, myRoutes);
```

#### Adding a Frontend Page

```tsx
// frontend/app/my-page/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

export default function MyPage() {
  const { isAuthenticated } = useAuthStore();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    loadData();
  }, [isAuthenticated]);

  const loadData = async () => {
    const response = await api.myEndpoint.get();
    setData(response.data);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Your UI here */}
    </div>
  );
}
```

#### Adding a Database Model

```prisma
// backend/prisma/schema.prisma
model MyModel {
  id          String   @id @default(uuid())
  name        String
  description String?
  userId      String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id])

  @@map("my_models")
}

// Then run migration
// npx prisma migrate dev --name add_my_model
```

### 4. Code Style Guidelines

#### TypeScript
```typescript
// Good - explicit types, clear names
interface CreateUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

async function createUser(data: CreateUserRequest): Promise<User> {
  // Implementation
}

// Bad - implicit any, unclear names
async function create(data) {
  // Implementation
}
```

#### React Components
```tsx
// Good - typed props, clear structure
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export function Button({ label, onClick, variant = 'primary' }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded ${variant === 'primary' ? 'bg-blue-600' : 'bg-gray-600'}`}
    >
      {label}
    </button>
  );
}

// Bad - no types, unclear
export function Btn(props) {
  return <button {...props} />;
}
```

#### Error Handling
```typescript
// Good - specific errors, proper logging
try {
  const result = await riskyOperation();
  return result;
} catch (error) {
  logger.error('Operation failed:', error);
  throw new AppError('Failed to complete operation', 500);
}

// Bad - swallow errors
try {
  await riskyOperation();
} catch (error) {
  // Silence
}
```

### 5. Testing Approach

```typescript
// Unit test example (not yet implemented, but this is the pattern)
describe('AuthService', () => {
  it('should hash password before saving', async () => {
    const password = 'test123';
    const user = await authService.register({
      email: 'test@example.com',
      password,
      firstName: 'Test',
      lastName: 'User'
    });

    expect(user.password).not.toBe(password);
    expect(await bcrypt.compare(password, user.password)).toBe(true);
  });
});
```

### 6. Deployment Checklist

Before deploying:
- [ ] Code passes linting: `npm run lint`
- [ ] Types check: `npm run type-check` (frontend) or `npx tsc --noEmit` (backend)
- [ ] Tests pass: `npm test` (when implemented)
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] API endpoints tested manually
- [ ] Frontend pages render correctly
- [ ] No console errors in browser
- [ ] No secrets in code

### 7. AI-Specific Considerations

When working with the AI features:

```typescript
// The AI service uses Anthropic Claude
// Session context is critical for coherent conversations

const systemPrompts = {
  IDEA_EXPLORATION: 'You are an expert startup advisor...',
  BUSINESS_PLANNING: 'You help create comprehensive business plans...',
  // etc.
};

// Always maintain conversation history
const session = await prisma.aISession.findUnique({
  where: { id: sessionId }
});

const messages = session.messages as AIMessage[];
messages.push({ role: 'user', content: userMessage });

const response = await anthropic.messages.create({
  model: 'claude-3-5-sonnet-20241022',
  system: systemPrompt,
  messages: messages
});
```

### 8. Security Reminders

**Always:**
- ✅ Validate all user input
- ✅ Use parameterized queries (Prisma does this)
- ✅ Hash passwords (bcrypt with 12 rounds)
- ✅ Verify JWT tokens
- ✅ Check user permissions
- ✅ Sanitize output (React does this by default)
- ✅ Use HTTPS in production
- ✅ Keep secrets in environment variables

**Never:**
- ❌ Trust user input
- ❌ Store passwords in plaintext
- ❌ Expose internal errors to users
- ❌ Commit secrets to git
- ❌ Use `eval()` or execute user code
- ❌ Disable CORS without good reason
- ❌ Skip authentication checks

### 9. Common Pitfalls

1. **Forgetting to authenticate routes**
   ```typescript
   // Always add authenticate middleware
   router.get('/protected', authenticate, controller);
   ```

2. **Not handling async errors**
   ```typescript
   // Always use try-catch or pass to next()
   router.post('/', async (req, res, next) => {
     try {
       // async code
     } catch (error) {
       next(error); // Important!
     }
   });
   ```

3. **Hardcoding values**
   ```typescript
   // Bad
   const apiUrl = 'http://localhost:3001';

   // Good
   const apiUrl = process.env.NEXT_PUBLIC_API_URL;
   ```

4. **Not validating input**
   ```typescript
   // Bad
   const user = await createUser(req.body);

   // Good
   const validated = validateUserInput(req.body);
   const user = await createUser(validated);
   ```

### 10. Priority Order for Next Tasks

If unsure what to work on, follow this priority:

1. **High Priority (User-facing features)**
   - AI chat interface with session management
   - Cap table UI with visualization
   - Business plan builder interface
   - Notes and collaboration UI

2. **Medium Priority (Developer experience)**
   - Comprehensive test suite
   - API documentation (Swagger/OpenAPI)
   - Error boundary components
   - Loading states and skeletons

3. **Low Priority (Nice to have)**
   - Advanced analytics dashboard
   - Export functionality (PDF)
   - Email notifications
   - Mobile responsiveness improvements

### 11. Getting Help

When stuck:

1. Check existing code for similar patterns
2. Review documentation in `/docs`
3. Check error logs: `docker-compose logs -f`
4. Review Prisma schema for data relationships
5. Test API with curl or Postman
6. Check AWS CloudWatch logs for production issues

### 12. Before Pushing Code

```bash
# Format code
cd backend && npm run format
cd frontend && npm run format

# Check for issues
npm run lint
npm run type-check

# Test locally
docker-compose up -d
# Visit http://localhost:3000 and test

# Commit with clear message
git add .
git commit -m "feat(component): add feature description"
git push
```

## Remember

- **Read before writing:** Understand existing patterns
- **Test thoroughly:** Both happy and error paths
- **Document decisions:** Update this file if you make architectural changes
- **Security first:** Never compromise on security
- **User experience:** Think about the end user
- **Performance:** Consider scalability
- **Maintainability:** Write code others can understand

Good luck! 🚀
