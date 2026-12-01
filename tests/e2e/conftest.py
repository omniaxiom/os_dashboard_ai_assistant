"""
Pytest configuration for E2E tests.
Provides shared fixtures and configuration for all E2E tests.
"""

import pytest
import sys
from pathlib import Path

# Add project root to path
project_root = Path(__file__).parent.parent.parent
sys.path.insert(0, str(project_root))


@pytest.fixture(scope="session")
def test_environment():
    """Define the test environment configuration."""
    return {
        "environment": "test",
        "api_base_url": "http://localhost:8000/api",
        "timeout": 10,
        "retries": 1,
    }


@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    """
    Setup test database before running tests.
    This ensures the database is initialized and has a clean state.
    """
    try:
        from assistant_hub_gui.assistant_hub.db_fixed import init_db
        
        # Initialize the database
        conn = init_db()
        conn.close()
    except Exception as e:
        print(f"Warning: Could not initialize test database: {e}")
    
    yield
    
    # Cleanup if needed (optional - keep data for debugging)


@pytest.fixture
def unique_timestamp():
    """Generate a unique timestamp for test data."""
    from datetime import datetime
    return datetime.now().timestamp()


@pytest.fixture
def sample_project(unique_timestamp):
    """Generate sample project data."""
    return {
        "name": f"Test Project {unique_timestamp}",
        "description": "Generated test project",
        "status": "active",
        "priority": "MEDIUM",
        "order_num": 0,
    }


@pytest.fixture
def sample_task(unique_timestamp):
    """Generate sample task data."""
    return {
        "title": f"Test Task {unique_timestamp}",
        "project": "General",
        "status": "TODO",
        "priority": "HIGH",
        "notes": "Generated test task",
        "owner": "Chris",
    }


@pytest.fixture
def sample_import_data(unique_timestamp):
    """Generate sample import data."""
    return {
        "projects": [
            {
                "name": f"Import Test 1 {unique_timestamp}",
                "description": "First import test",
                "status": "active",
                "priority": "HIGH",
                "tasks": [
                    {
                        "title": "Imported Task A",
                        "status": "TODO",
                        "priority": "HIGH",
                    },
                    {
                        "title": "Imported Task B",
                        "status": "IN_PROGRESS",
                        "priority": "MEDIUM",
                    },
                ],
            },
            {
                "name": f"Import Test 2 {unique_timestamp}",
                "description": "Second import test",
                "status": "planning",
                "priority": "LOW",
            },
        ],
        "overwrite_existing": False,
        "import_tasks": True,
        "import_links": True,
    }


# Markers for categorizing tests
def pytest_configure(config):
    """Register custom markers."""
    config.addinivalue_line("markers", "e2e: marks tests as end-to-end tests")
    config.addinivalue_line("markers", "slow: marks tests as slow running")
    config.addinivalue_line("markers", "integration: marks tests as integration tests")
    config.addinivalue_line("markers", "regression: marks tests as regression tests")
    config.addinivalue_line("markers", "smoke: marks tests as smoke tests")


def pytest_collection_modifyitems(items):
    """Attach the e2e marker to all tests collected under tests/e2e/."""
    e2e_root = Path(__file__).parent.resolve()
    for item in items:
        try:
            if e2e_root in Path(item.fspath).resolve().parents:
                item.add_marker(pytest.mark.e2e)
        except Exception:
            pass


_CACHED_E2E_TOKEN: str | None = None


def _ensure_e2e_token() -> str:
    global _CACHED_E2E_TOKEN
    if _CACHED_E2E_TOKEN:
        return _CACHED_E2E_TOKEN
    import uuid
    from datetime import datetime, timedelta
    from backend_api.db import db_session
    from backend_api.security import AuthUser, create_access_token, hash_password

    uid = uuid.uuid4().hex[:10]
    user_id = str(uuid.uuid4())
    email = f"e2e_{uid}@osdashboard.io"
    now = datetime.now().isoformat(timespec="seconds")
    with db_session() as db:
        db.execute(
            """
            INSERT INTO users (
                id, email, display_name, password_hash, is_admin, environment,
                disabled, created_at, last_login, tenant_id, workspace_id
            )
            VALUES (?, ?, ?, ?, 0, 'demo', 0, ?, NULL, 'default-tenant', 'default-workspace')
            """,
            (user_id, email, f"e2e_{uid}", hash_password("e2e-test-password-123"), now),
        )
        db.commit()
    user = AuthUser(
        id=user_id,
        email=email,
        display_name=f"e2e_{uid}",
        is_admin=False,
        environment="demo",
        disabled=False,
        tenant_id="default-tenant",
        workspace_id="default-workspace",
    )
    _CACHED_E2E_TOKEN = create_access_token(user=user, expires_in=timedelta(hours=12))
    return _CACHED_E2E_TOKEN


@pytest.fixture(autouse=True)
def _authenticate_e2e_client(request):
    """Attach a real JWT bearer token to E2E TestClients and AsyncClients (except auth flow tests)."""
    if request.module.__name__.endswith("test_auth_login_signup"):
        return
    for fixture_name in ("client", "async_client"):
        if fixture_name in request.fixturenames:
            c = request.getfixturevalue(fixture_name)
            if "Authorization" not in c.headers:
                c.headers["Authorization"] = f"Bearer {_ensure_e2e_token()}"
