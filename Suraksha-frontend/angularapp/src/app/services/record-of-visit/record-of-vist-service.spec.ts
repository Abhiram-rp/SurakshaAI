import { TestBed } from '@angular/core/testing';

import { RecordOfVisitService } from './record-of-vist-service';

describe('RecordOfVisitService', () => {
  let service: RecordOfVisitService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RecordOfVisitService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
