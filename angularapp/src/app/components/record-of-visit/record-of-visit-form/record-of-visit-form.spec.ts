import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecordOfVisitForm } from './record-of-visit-form';

describe('RecordOfVisitForm', () => {
  let component: RecordOfVisitForm;
  let fixture: ComponentFixture<RecordOfVisitForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecordOfVisitForm],
    }).compileComponents();

    fixture = TestBed.createComponent(RecordOfVisitForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
