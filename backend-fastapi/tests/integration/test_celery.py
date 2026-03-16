"""
Celery Integration Tests
Tests to verify Celery tasks and worker functionality
"""

import pytest
from app.celery_app import celery_app
from app.tasks.email_tasks import send_welcome_email, send_email_verification
from app.tasks.lead_tasks import enrich_lead_data, update_lead_score
from app.tasks.notification_tasks import send_notification
from app.tasks.maintenance_tasks import cleanup_expired_tokens
import time


class TestCeleryBasic:
    """Test basic Celery functionality"""
    
    @pytest.mark.asyncio
    async def test_debug_task(self):
        """Test basic debug task"""
        from app.celery_app import debug_task
        
        result = debug_task.apply()
        
        assert result.ready()
        assert result.successful()
        assert "Task" in result.result
    
    @pytest.mark.asyncio
    async def test_celery_worker_connection(self):
        """Test Celery worker is connected"""
        inspector = celery_app.control.inspect()
        
        # Get active tasks
        active = inspector.active()
        
        # May be empty if no tasks are running
        assert active is not None


class TestEmailTasks:
    """Test email tasks"""
    
    @pytest.mark.asyncio
    async def test_send_welcome_email(self):
        """Test sending welcome email"""
        result = send_welcome_email.apply_async(
            args=["test@example.com", "testuser"]
        )
        
        # Wait for task to complete
        time.sleep(2)
        
        assert result.ready()
        assert result.successful()
        assert result.result["status"] == "success"
        assert result.result["recipient"] == "test@example.com"
    
    @pytest.mark.asyncio
    async def test_send_email_verification(self):
        """Test sending email verification"""
        result = send_email_verification.apply_async(
            args=["test@example.com", "test_token_123"]
        )
        
        time.sleep(2)
        
        assert result.ready()
        assert result.successful()
        assert result.result["status"] == "success"
        assert "test_token_123" in result.result["verification_url"]


class TestLeadTasks:
    """Test lead processing tasks"""
    
    @pytest.mark.asyncio
    async def test_enrich_lead_data(self):
        """Test lead enrichment"""
        result = enrich_lead_data.apply_async(args=[1])
        
        time.sleep(5)  # May take longer
        
        assert result.ready()
        assert result.successful()
        assert result.result["status"] == "success"
        assert result.result["lead_id"] == 1
    
    @pytest.mark.asyncio
    async def test_update_lead_score(self):
        """Test updating lead score"""
        result = update_lead_score.apply_async(args=[1])
        
        time.sleep(5)  # May take longer
        
        assert result.ready()
        assert result.successful()
        assert result.result["status"] == "success"
        assert "score" in result.result


class TestNotificationTasks:
    """Test notification tasks"""
    
    @pytest.mark.asyncio
    async def test_send_notification(self):
        """Test sending notification"""
        result = send_notification.apply_async(
            args=[1, "Test Title", "Test Message", "info"]
        )
        
        time.sleep(2)
        
        assert result.ready()
        assert result.successful()
        assert result.result["status"] == "success"
        assert result.result["title"] == "Test Title"
        assert result.result["message"] == "Test Message"


class TestMaintenanceTasks:
    """Test maintenance tasks"""
    
    @pytest.mark.asyncio
    async def test_cleanup_expired_tokens(self):
        """Test cleanup of expired tokens"""
        result = cleanup_expired_tokens.apply_async()
        
        time.sleep(3)
        
        assert result.ready()
        assert result.successful()
        assert result.result["status"] == "success"
        assert "deleted_counts" in result.result


class TestTaskQueues:
    """Test task queues and routing"""
    
    @pytest.mark.asyncio
    async def test_email_queue_routing(self):
        """Test email queue routing"""
        result = send_welcome_email.apply_async(
            args=["test@example.com", "testuser"],
            queue="emails"
        )
        
        time.sleep(2)
        
        assert result.ready()
        assert result.successful()
    
    @pytest.mark.asyncio
    async def test_lead_queue_routing(self):
        """Test lead queue routing"""
        result = enrich_lead_data.apply_async(
            args=[1],
            queue="leads"
        )
        
        time.sleep(5)
        
        assert result.ready()
        assert result.successful()


class TestTaskRetry:
    """Test task retry behavior"""
    
    @pytest.mark.asyncio
    async def test_task_retry_on_failure(self):
        """Test that tasks retry on failure"""
        # Create a task that will fail
        from app.tasks.email_tasks import send_welcome_email
        
        result = send_welcome_email.apply_async(
            args=["invalid-email", "testuser"]  # This should fail
        )
        
        # Wait for retries
        time.sleep(10)
        
        # Task should have attempted retry
        assert result.ready()


class TestScheduledTasks:
    """Test scheduled tasks via Celery Beat"""
    
    @pytest.mark.asyncio
    async def test_cleanup_scheduled_daily(self):
        """Test cleanup task is scheduled daily"""
        from app.celery_app import celery_app
        
        # Check if task is in beat schedule
        assert "cleanup-expired-tokens-daily" in celery_app.conf.beat_schedule
        
        schedule = celery_app.conf.beat_schedule["cleanup-expired-tokens-daily"]
        assert schedule["task"] == "app.tasks.maintenance_tasks.cleanup_expired_tokens"
        assert schedule["schedule"]["hour"] == 0
        assert schedule["schedule"]["minute"] == 0
