#!/usr/bin/env python3
"""
Backend API Testing Script for StartupSaathi Platform
Tests all authentication, case studies, consultations, and user profile APIs
"""

import requests
import json
import sys
import os
from datetime import datetime

# Get base URL from environment or use default
BASE_URL = "https://rural-venture-hub.preview.emergentagent.com/api"

class StartupSaathiTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.auth_token = None
        self.user_data = None
        self.test_results = []
        # Use timestamp to ensure unique email for each test run
        import time
        timestamp = int(time.time())
        self.test_email = f"rajesh.startup.{timestamp}@example.com"
        
    def log_test(self, test_name, success, message, response_data=None):
        """Log test results"""
        result = {
            'test': test_name,
            'success': success,
            'message': message,
            'timestamp': datetime.now().isoformat(),
            'response_data': response_data
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name} - {message}")
        if response_data and not success:
            print(f"   Response: {response_data}")
    
    def test_init_case_studies(self):
        """Test case studies initialization"""
        try:
            response = requests.post(f"{self.base_url}/init-case-studies", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                self.log_test("Initialize Case Studies", True, 
                            f"Case studies initialized successfully. Count: {data.get('count', 'unknown')}")
                return True
            else:
                self.log_test("Initialize Case Studies", False, 
                            f"Failed with status {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Initialize Case Studies", False, f"Exception: {str(e)}")
            return False
    
    def test_signup(self):
        """Test user signup"""
        # Use timestamp to ensure unique email
        import time
        timestamp = int(time.time())
        signup_data = {
            "email": f"rajesh.startup.{timestamp}@example.com",
            "password": "SecurePass123!",
            "name": "Rajesh Kumar",
            "businessStage": "Idea",
            "industry": "Agriculture"
        }
        
        try:
            response = requests.post(f"{self.base_url}/auth/signup", 
                                   json=signup_data, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'token' in data and 'user' in data:
                    self.auth_token = data['token']
                    self.user_data = data['user']
                    self.log_test("User Signup", True, 
                                f"User created successfully. ID: {data['user']['id']}")
                    return True
                else:
                    self.log_test("User Signup", False, 
                                "Missing token or user in response", data)
                    return False
            else:
                self.log_test("User Signup", False, 
                            f"Failed with status {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("User Signup", False, f"Exception: {str(e)}")
            return False
    
    def test_duplicate_signup(self):
        """Test duplicate email signup (should fail)"""
        # Use the same email as the signup test to test duplicate detection
        import time
        timestamp = int(time.time())
        signup_data = {
            "email": f"rajesh.startup.{timestamp}@example.com",  # Same email as above
            "password": "AnotherPass123!",
            "name": "Another Rajesh",
            "businessStage": "Growth",
            "industry": "Technology"
        }
        
        try:
            response = requests.post(f"{self.base_url}/auth/signup", 
                                   json=signup_data, timeout=10)
            
            if response.status_code == 400:
                data = response.json()
                if 'error' in data and 'already exists' in data['error'].lower():
                    self.log_test("Duplicate Email Signup", True, 
                                "Correctly rejected duplicate email")
                    return True
                else:
                    self.log_test("Duplicate Email Signup", False, 
                                "Wrong error message for duplicate email", data)
                    return False
            else:
                self.log_test("Duplicate Email Signup", False, 
                            f"Should have failed with 400, got {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Duplicate Email Signup", False, f"Exception: {str(e)}")
            return False
    
    def test_login(self):
        """Test user login"""
        # Use the same email as signup test
        import time
        timestamp = int(time.time())
        login_data = {
            "email": f"rajesh.startup.{timestamp}@example.com",
            "password": "SecurePass123!"
        }
        
        try:
            response = requests.post(f"{self.base_url}/auth/login", 
                                   json=login_data, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'token' in data and 'user' in data:
                    self.auth_token = data['token']  # Update token
                    self.user_data = data['user']
                    self.log_test("User Login", True, 
                                f"Login successful for user: {data['user']['name']}")
                    return True
                else:
                    self.log_test("User Login", False, 
                                "Missing token or user in response", data)
                    return False
            else:
                self.log_test("User Login", False, 
                            f"Failed with status {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("User Login", False, f"Exception: {str(e)}")
            return False
    
    def test_invalid_login(self):
        """Test login with invalid credentials"""
        import time
        timestamp = int(time.time())
        login_data = {
            "email": f"rajesh.startup.{timestamp}@example.com",
            "password": "WrongPassword123!"
        }
        
        try:
            response = requests.post(f"{self.base_url}/auth/login", 
                                   json=login_data, timeout=10)
            
            if response.status_code == 401:
                data = response.json()
                if 'error' in data and 'invalid' in data['error'].lower():
                    self.log_test("Invalid Login", True, 
                                "Correctly rejected invalid credentials")
                    return True
                else:
                    self.log_test("Invalid Login", False, 
                                "Wrong error message for invalid credentials", data)
                    return False
            else:
                self.log_test("Invalid Login", False, 
                            f"Should have failed with 401, got {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Invalid Login", False, f"Exception: {str(e)}")
            return False
    
    def test_auth_me(self):
        """Test token verification endpoint"""
        if not self.auth_token:
            self.log_test("Auth Me", False, "No auth token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.auth_token}"}
        
        try:
            response = requests.get(f"{self.base_url}/auth/me", 
                                  headers=headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'user' in data:
                    user = data['user']
                    self.log_test("Auth Me", True, 
                                f"Token verified. User: {user['name']} ({user['email']})")
                    return True
                else:
                    self.log_test("Auth Me", False, 
                                "Missing user in response", data)
                    return False
            else:
                self.log_test("Auth Me", False, 
                            f"Failed with status {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Auth Me", False, f"Exception: {str(e)}")
            return False
    
    def test_auth_me_invalid_token(self):
        """Test auth/me with invalid token"""
        headers = {"Authorization": "Bearer invalid_token_here"}
        
        try:
            response = requests.get(f"{self.base_url}/auth/me", 
                                  headers=headers, timeout=10)
            
            if response.status_code == 401:
                self.log_test("Auth Me Invalid Token", True, 
                            "Correctly rejected invalid token")
                return True
            else:
                self.log_test("Auth Me Invalid Token", False, 
                            f"Should have failed with 401, got {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Auth Me Invalid Token", False, f"Exception: {str(e)}")
            return False
    
    def test_get_case_studies(self):
        """Test getting all case studies"""
        try:
            response = requests.get(f"{self.base_url}/case-studies", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'caseStudies' in data:
                    case_studies = data['caseStudies']
                    self.log_test("Get Case Studies", True, 
                                f"Retrieved {len(case_studies)} case studies")
                    return True
                else:
                    self.log_test("Get Case Studies", False, 
                                "Missing caseStudies in response", data)
                    return False
            else:
                self.log_test("Get Case Studies", False, 
                            f"Failed with status {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Get Case Studies", False, f"Exception: {str(e)}")
            return False
    
    def test_filter_case_studies_by_industry(self):
        """Test filtering case studies by industry"""
        try:
            response = requests.get(f"{self.base_url}/case-studies?industry=Agriculture", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'caseStudies' in data:
                    case_studies = data['caseStudies']
                    # Check if all returned case studies are Agriculture
                    agriculture_count = sum(1 for cs in case_studies if cs.get('industry') == 'Agriculture')
                    if agriculture_count == len(case_studies) and len(case_studies) > 0:
                        self.log_test("Filter Case Studies by Industry", True, 
                                    f"Correctly filtered {len(case_studies)} Agriculture case studies")
                        return True
                    else:
                        self.log_test("Filter Case Studies by Industry", False, 
                                    f"Filter failed. Expected all Agriculture, got mixed results")
                        return False
                else:
                    self.log_test("Filter Case Studies by Industry", False, 
                                "Missing caseStudies in response", data)
                    return False
            else:
                self.log_test("Filter Case Studies by Industry", False, 
                            f"Failed with status {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Filter Case Studies by Industry", False, f"Exception: {str(e)}")
            return False
    
    def test_filter_case_studies_by_stage(self):
        """Test filtering case studies by business stage"""
        try:
            response = requests.get(f"{self.base_url}/case-studies?businessStage=Growth", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'caseStudies' in data:
                    case_studies = data['caseStudies']
                    # Check if all returned case studies are Growth stage
                    growth_count = sum(1 for cs in case_studies if cs.get('businessStage') == 'Growth')
                    if growth_count == len(case_studies) and len(case_studies) > 0:
                        self.log_test("Filter Case Studies by Stage", True, 
                                    f"Correctly filtered {len(case_studies)} Growth stage case studies")
                        return True
                    else:
                        self.log_test("Filter Case Studies by Stage", False, 
                                    f"Filter failed. Expected all Growth, got mixed results")
                        return False
                else:
                    self.log_test("Filter Case Studies by Stage", False, 
                                "Missing caseStudies in response", data)
                    return False
            else:
                self.log_test("Filter Case Studies by Stage", False, 
                            f"Failed with status {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Filter Case Studies by Stage", False, f"Exception: {str(e)}")
            return False
    
    def test_get_case_study_by_id(self):
        """Test getting a specific case study by ID"""
        # First get all case studies to get a valid ID
        try:
            response = requests.get(f"{self.base_url}/case-studies", timeout=10)
            if response.status_code != 200:
                self.log_test("Get Case Study by ID", False, "Could not get case studies list")
                return False
            
            case_studies = response.json()['caseStudies']
            if not case_studies:
                self.log_test("Get Case Study by ID", False, "No case studies available")
                return False
            
            # Use the first case study ID
            case_study_id = case_studies[0]['id']
            
            # Now test getting by ID
            response = requests.get(f"{self.base_url}/case-studies/{case_study_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'caseStudy' in data:
                    case_study = data['caseStudy']
                    if case_study['id'] == case_study_id:
                        self.log_test("Get Case Study by ID", True, 
                                    f"Retrieved case study: {case_study['title']}")
                        return True
                    else:
                        self.log_test("Get Case Study by ID", False, 
                                    "ID mismatch in returned case study")
                        return False
                else:
                    self.log_test("Get Case Study by ID", False, 
                                "Missing caseStudy in response", data)
                    return False
            else:
                self.log_test("Get Case Study by ID", False, 
                            f"Failed with status {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Get Case Study by ID", False, f"Exception: {str(e)}")
            return False
    
    def test_get_case_study_invalid_id(self):
        """Test getting case study with invalid ID"""
        try:
            response = requests.get(f"{self.base_url}/case-studies/invalid-id-123", timeout=10)
            
            if response.status_code == 404:
                self.log_test("Get Case Study Invalid ID", True, 
                            "Correctly returned 404 for invalid ID")
                return True
            else:
                self.log_test("Get Case Study Invalid ID", False, 
                            f"Should have returned 404, got {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Get Case Study Invalid ID", False, f"Exception: {str(e)}")
            return False
    
    def test_create_consultation(self):
        """Test creating a consultation request"""
        if not self.auth_token:
            self.log_test("Create Consultation", False, "No auth token available")
            return False
        
        consultation_data = {
            "name": "Rajesh Kumar",
            "email": "rajesh.startup@example.com",
            "businessStage": "Idea",
            "industry": "Agriculture",
            "message": "I need guidance on setting up an agricultural marketplace. I have identified the problem of middlemen exploitation in my village and want to create a direct farmer-to-consumer platform. Looking for advice on initial funding, technology choices, and go-to-market strategy."
        }
        
        headers = {"Authorization": f"Bearer {self.auth_token}"}
        
        try:
            response = requests.post(f"{self.base_url}/consultations", 
                                   json=consultation_data, headers=headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'consultationId' in data:
                    self.log_test("Create Consultation", True, 
                                f"Consultation created successfully. ID: {data['consultationId']}")
                    return True
                else:
                    self.log_test("Create Consultation", False, 
                                "Missing consultationId in response", data)
                    return False
            else:
                self.log_test("Create Consultation", False, 
                            f"Failed with status {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Create Consultation", False, f"Exception: {str(e)}")
            return False
    
    def test_create_consultation_no_auth(self):
        """Test creating consultation without authentication"""
        consultation_data = {
            "name": "Test User",
            "email": "test@example.com",
            "businessStage": "Idea",
            "industry": "Technology",
            "message": "Test message"
        }
        
        try:
            response = requests.post(f"{self.base_url}/consultations", 
                                   json=consultation_data, timeout=10)
            
            if response.status_code == 401:
                self.log_test("Create Consultation No Auth", True, 
                            "Correctly rejected request without authentication")
                return True
            else:
                self.log_test("Create Consultation No Auth", False, 
                            f"Should have failed with 401, got {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Create Consultation No Auth", False, f"Exception: {str(e)}")
            return False
    
    def test_get_user_consultations(self):
        """Test getting user's consultation requests"""
        if not self.auth_token:
            self.log_test("Get User Consultations", False, "No auth token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.auth_token}"}
        
        try:
            response = requests.get(f"{self.base_url}/consultations", 
                                  headers=headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'consultations' in data:
                    consultations = data['consultations']
                    self.log_test("Get User Consultations", True, 
                                f"Retrieved {len(consultations)} consultation(s)")
                    return True
                else:
                    self.log_test("Get User Consultations", False, 
                                "Missing consultations in response", data)
                    return False
            else:
                self.log_test("Get User Consultations", False, 
                            f"Failed with status {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Get User Consultations", False, f"Exception: {str(e)}")
            return False
    
    def test_get_consultations_no_auth(self):
        """Test getting consultations without authentication"""
        try:
            response = requests.get(f"{self.base_url}/consultations", timeout=10)
            
            if response.status_code == 401:
                self.log_test("Get Consultations No Auth", True, 
                            "Correctly rejected request without authentication")
                return True
            else:
                self.log_test("Get Consultations No Auth", False, 
                            f"Should have failed with 401, got {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Get Consultations No Auth", False, f"Exception: {str(e)}")
            return False
    
    def test_update_user_profile(self):
        """Test updating user profile"""
        if not self.auth_token:
            self.log_test("Update User Profile", False, "No auth token available")
            return False
        
        profile_data = {
            "name": "Rajesh Kumar Patil",
            "businessStage": "Growth",
            "industry": "AgriTech"
        }
        
        headers = {"Authorization": f"Bearer {self.auth_token}"}
        
        try:
            response = requests.put(f"{self.base_url}/user/profile", 
                                  json=profile_data, headers=headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'user' in data:
                    user = data['user']
                    if (user['name'] == profile_data['name'] and 
                        user['businessStage'] == profile_data['businessStage'] and
                        user['industry'] == profile_data['industry']):
                        self.log_test("Update User Profile", True, 
                                    f"Profile updated successfully: {user['name']}")
                        return True
                    else:
                        self.log_test("Update User Profile", False, 
                                    "Profile data not updated correctly", data)
                        return False
                else:
                    self.log_test("Update User Profile", False, 
                                "Missing user in response", data)
                    return False
            else:
                self.log_test("Update User Profile", False, 
                            f"Failed with status {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Update User Profile", False, f"Exception: {str(e)}")
            return False
    
    def test_update_profile_no_auth(self):
        """Test updating profile without authentication"""
        profile_data = {
            "name": "Test User",
            "businessStage": "Growth",
            "industry": "Technology"
        }
        
        try:
            response = requests.put(f"{self.base_url}/user/profile", 
                                  json=profile_data, timeout=10)
            
            if response.status_code == 401:
                self.log_test("Update Profile No Auth", True, 
                            "Correctly rejected request without authentication")
                return True
            else:
                self.log_test("Update Profile No Auth", False, 
                            f"Should have failed with 401, got {response.status_code}", response.json())
                return False
                
        except Exception as e:
            self.log_test("Update Profile No Auth", False, f"Exception: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all tests in sequence"""
        print(f"🚀 Starting StartupSaathi Backend API Tests")
        print(f"📍 Base URL: {self.base_url}")
        print("=" * 60)
        
        # Test sequence as per requirements
        tests = [
            # 1. Initialize case studies first
            self.test_init_case_studies,
            
            # 2. Test signup flow
            self.test_signup,
            self.test_duplicate_signup,
            
            # 3. Test login flow
            self.test_login,
            self.test_invalid_login,
            
            # 4. Test token verification
            self.test_auth_me,
            self.test_auth_me_invalid_token,
            
            # 5. Test case studies
            self.test_get_case_studies,
            self.test_filter_case_studies_by_industry,
            self.test_filter_case_studies_by_stage,
            self.test_get_case_study_by_id,
            self.test_get_case_study_invalid_id,
            
            # 6. Test consultations (protected)
            self.test_create_consultation,
            self.test_create_consultation_no_auth,
            self.test_get_user_consultations,
            self.test_get_consultations_no_auth,
            
            # 7. Test profile update (protected)
            self.test_update_user_profile,
            self.test_update_profile_no_auth,
        ]
        
        for test in tests:
            test()
            print()  # Add spacing between tests
        
        # Summary
        print("=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results if result['success'])
        failed = len(self.test_results) - passed
        
        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {failed}")
        print(f"📈 Success Rate: {(passed/len(self.test_results)*100):.1f}%")
        
        if failed > 0:
            print("\n🔍 FAILED TESTS:")
            for result in self.test_results:
                if not result['success']:
                    print(f"   ❌ {result['test']}: {result['message']}")
        
        return passed, failed

if __name__ == "__main__":
    tester = StartupSaathiTester()
    passed, failed = tester.run_all_tests()
    
    # Exit with error code if any tests failed
    sys.exit(0 if failed == 0 else 1)