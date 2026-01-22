import requests
import sys
import json
from datetime import datetime
import time

class CurationOpsAPITester:
    def __init__(self, base_url="https://digital-curator.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=timeout)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, response.text
            else:
                details = f"Expected {expected_status}, got {response.status_code}. Response: {response.text[:200]}"
                self.log_test(name, False, details)
                return False, {}

        except requests.exceptions.Timeout:
            self.log_test(name, False, f"Request timeout after {timeout}s")
            return False, {}
        except Exception as e:
            self.log_test(name, False, f"Request error: {str(e)}")
            return False, {}

    def test_health_endpoint(self):
        """Test /api/health endpoint"""
        print("\n" + "="*50)
        print("TESTING HEALTH ENDPOINT")
        print("="*50)
        
        success, response = self.run_test(
            "Health Check API",
            "GET",
            "health",
            200
        )
        
        if success:
            print(f"   Health Response: {json.dumps(response, indent=2)}")
            
            # Validate response structure
            required_fields = ['s3', 'rabbitmq', 'overall']
            for field in required_fields:
                if field not in response:
                    self.log_test(f"Health Response - {field} field", False, f"Missing {field} field")
                else:
                    self.log_test(f"Health Response - {field} field", True)
            
            # Check S3 status
            if 's3' in response:
                s3_status = response['s3'].get('status')
                bucket = response['s3'].get('bucket')
                self.log_test("S3 Status Check", s3_status == 'connected', f"S3 Status: {s3_status}")
                self.log_test("S3 Bucket Info", bucket == 'bucketcoomerst', f"Bucket: {bucket}")
            
            # Check RabbitMQ status
            if 'rabbitmq' in response:
                rabbitmq_status = response['rabbitmq'].get('status')
                queue = response['rabbitmq'].get('queue')
                self.log_test("RabbitMQ Status Check", rabbitmq_status == 'connected', f"RabbitMQ Status: {rabbitmq_status}")
                self.log_test("RabbitMQ Queue Info", queue == 'fila_legendas', f"Queue: {queue}")
            
            # Check overall status
            overall = response.get('overall')
            self.log_test("Overall Health Status", overall in ['healthy', 'degraded'], f"Overall: {overall}")
            
            return response
        
        return None

    def test_scan_endpoints(self):
        """Test scan related endpoints"""
        print("\n" + "="*50)
        print("TESTING SCAN ENDPOINTS")
        print("="*50)
        
        # Test scan start endpoint
        success, response = self.run_test(
            "Start Curation Scan",
            "POST",
            "scan/start",
            200,
            timeout=60  # Longer timeout for scan operation
        )
        
        if success:
            print(f"   Scan Response: {json.dumps(response, indent=2)}")
            
            # Validate scan response structure
            expected_fields = ['total_scanned', 'images_sent', 'files_ignored', 'status']
            for field in expected_fields:
                if field not in response:
                    self.log_test(f"Scan Response - {field} field", False, f"Missing {field} field")
                else:
                    self.log_test(f"Scan Response - {field} field", True)
            
            # Check scan statistics
            total_scanned = response.get('total_scanned', 0)
            images_sent = response.get('images_sent', 0)
            files_ignored = response.get('files_ignored', 0)
            status = response.get('status', '')
            
            self.log_test("Scan Statistics - Total Scanned", isinstance(total_scanned, int), f"Total: {total_scanned}")
            self.log_test("Scan Statistics - Images Sent", isinstance(images_sent, int), f"Sent: {images_sent}")
            self.log_test("Scan Statistics - Files Ignored", isinstance(files_ignored, int), f"Ignored: {files_ignored}")
            self.log_test("Scan Status", status in ['completed', 'error', 'running'], f"Status: {status}")
            
            # Check ignored reasons if present
            if 'ignored_reasons' in response:
                ignored_reasons = response['ignored_reasons']
                expected_reasons = ['directory', 'contains_banner', 'invalid_extension']
                for reason in expected_reasons:
                    if reason in ignored_reasons:
                        self.log_test(f"Ignored Reason - {reason}", True, f"Count: {ignored_reasons[reason]}")
        
        # Test scan history endpoint
        success, history = self.run_test(
            "Get Scan History",
            "GET",
            "scan/history",
            200
        )
        
        if success:
            self.log_test("Scan History Response", isinstance(history, list), f"History entries: {len(history)}")
            if history:
                print(f"   Latest scan: {json.dumps(history[0], indent=2)}")

    def test_basic_endpoints(self):
        """Test basic API endpoints"""
        print("\n" + "="*50)
        print("TESTING BASIC ENDPOINTS")
        print("="*50)
        
        # Test root endpoint
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        
        if success:
            expected_message = "Hello World"
            actual_message = response.get('message', '')
            self.log_test("Root Message Content", actual_message == expected_message, f"Message: {actual_message}")

    def test_status_endpoints(self):
        """Test status check endpoints"""
        print("\n" + "="*50)
        print("TESTING STATUS ENDPOINTS")
        print("="*50)
        
        # Test create status check
        test_data = {
            "client_name": f"test_client_{int(time.time())}"
        }
        
        success, response = self.run_test(
            "Create Status Check",
            "POST",
            "status",
            200,
            data=test_data
        )
        
        if success:
            required_fields = ['id', 'client_name', 'timestamp']
            for field in required_fields:
                if field not in response:
                    self.log_test(f"Status Create - {field} field", False, f"Missing {field} field")
                else:
                    self.log_test(f"Status Create - {field} field", True)
        
        # Test get status checks
        success, response = self.run_test(
            "Get Status Checks",
            "GET",
            "status",
            200
        )
        
        if success:
            self.log_test("Status List Response", isinstance(response, list), f"Status entries: {len(response)}")

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting CurationOps API Testing")
        print(f"Base URL: {self.base_url}")
        print(f"API URL: {self.api_url}")
        
        start_time = time.time()
        
        # Run test suites
        self.test_basic_endpoints()
        health_data = self.test_health_endpoint()
        self.test_status_endpoints()
        
        # Only run scan tests if services are healthy
        if health_data and health_data.get('overall') == 'healthy':
            self.test_scan_endpoints()
        else:
            print("\n⚠️  Skipping scan tests - services not healthy")
            self.log_test("Scan Tests", False, "Services not healthy - skipped scan tests")
        
        end_time = time.time()
        
        # Print final results
        print("\n" + "="*60)
        print("FINAL TEST RESULTS")
        print("="*60)
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        print(f"Total Time: {end_time - start_time:.2f}s")
        
        # Print failed tests
        failed_tests = [result for result in self.test_results if not result['success']]
        if failed_tests:
            print(f"\n❌ FAILED TESTS ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"   • {test['test']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test execution"""
    tester = CurationOpsAPITester()
    
    try:
        success = tester.run_all_tests()
        return 0 if success else 1
    except KeyboardInterrupt:
        print("\n\n⚠️  Tests interrupted by user")
        return 1
    except Exception as e:
        print(f"\n\n💥 Test execution failed: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())