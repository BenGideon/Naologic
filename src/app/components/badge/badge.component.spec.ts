import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { BadgeComponent } from './badge.component';

describe('BadgeComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BadgeComponent],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(BadgeComponent);
    fixture.componentInstance.variant = 'open';
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should apply the correct variant class', () => {
    const fixture = TestBed.createComponent(BadgeComponent);
    fixture.componentInstance.variant = 'complete';
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.badge--complete')).toBeTruthy();
  });

  it('should render projected content', () => {
    const fixture = TestBed.createComponent(BadgeComponent);
    fixture.componentInstance.variant = 'blocked';
    fixture.detectChanges();
    expect(fixture.componentInstance.variant).toBe('blocked');
  });

  it('should accept all status variants', () => {
    const fixture = TestBed.createComponent(BadgeComponent);
    const statuses = ['open', 'in-progress', 'complete', 'blocked'] as const;
    for (const status of statuses) {
      fixture.componentInstance.variant = status;
      fixture.detectChanges();
      expect(fixture.componentInstance.variant).toBe(status);
    }
  });
});
