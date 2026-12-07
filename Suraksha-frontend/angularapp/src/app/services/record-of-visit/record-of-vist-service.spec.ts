import { TestBed } from '@angular/core/testing';

import { RecordOfVistService } from './record-of-vist-service';

describe('RecordOfVistService', () => {
  let service: RecordOfVistService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RecordOfVistService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
