import "@testing-library/jest-dom/vitest";
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GretelActivity, resolveGretelTarget } from '../GretelActivity';
import { GretelPresence } from '../GretelPresence';
import { gretelEvent, onGretelEvent } from '@/lib/gretel-bus';
vi.mock('@/lib/gretel-voice', async importOriginal => ({
  ...await importOriginal<typeof import('@/lib/gretel-voice')>(),
  speakAsGretel: vi.fn(() => Promise.resolve()), cancelGretelSpeech: vi.fn(), isGretelVoiceMuted: () => false,
}));
afterEach(() => vi.useRealTimers());
describe('page-aware exercise help', () => {
  it.each(['freehand', 'trace'])('gives usable writing guidance for %s without requiring point taps', (mode) => {
    const delivered = vi.fn();
    const off = onGretelEvent((type, detail) => {
      if (type === 'support:delivered') delivered(detail);
    });
    const { unmount } = render(
      <GretelActivity id={`writing-${mode}`} pageNumber={6} kind="writing-line">
        <div className={`fp-writing-line--${mode}`}><canvas aria-label="Escritura" /></div>
      </GretelActivity>,
    );
    act(() => gretelEvent('guide:reaction', { activityId: `writing-${mode}`, reaction: 'cue' }));
    expect(delivered).toHaveBeenCalledWith(expect.objectContaining({
      activityId: `writing-${mode}`,
      text: 'Observa la letra de ejemplo y escríbela. Tu escritura se conserva.',
    }));
    off();
    unmount();
  });

  it('demonstrates one target without disabling distractors; recovery remains assisted', async () => {
    vi.useFakeTimers();
    render(<><GretelPresence bookMode autoIntro={false} /><GretelActivity id="test-exercise" pageNumber={19} kind="picture-grid">
      <button data-gretel-correct="false" onClick={() => gretelEvent('answer:wrong')}>Distractor</button>
      <button data-gretel-correct="true" onClick={() => { gretelEvent('answer:correct'); gretelEvent('activity:complete'); }}>Target</button>
    </GretelActivity></>);
    act(() => gretelEvent('page:revealed', { pageNumber: 19 }));
    const wrong = screen.getByText('Distractor');
    fireEvent.focus(wrong);
    fireEvent.click(wrong);
    expect(screen.getByTestId('gretel-presence')).toHaveAttribute('data-reaction', 'cue');
    fireEvent.click(wrong);
    expect(screen.getByText('Target')).toHaveAttribute('data-gretel-highlight', 'hint');
    fireEvent.click(wrong);
    expect(wrong).toBeEnabled();
    expect(screen.getByText('Target')).toHaveAttribute('data-gretel-highlight', 'demonstration');
    fireEvent.click(screen.getByText('Target'));
    expect(screen.getByTestId('gretel-presence')).toHaveAttribute('data-reaction', 'independent-retry');
    await act(async () => { await vi.advanceTimersByTimeAsync(1700); });
    expect(screen.getByText('Distractor')).not.toBeDisabled();
    fireEvent.focus(screen.getByText('Target'));
    fireEvent.click(screen.getByText('Target'));
    expect(screen.getByTestId('gretel-presence')).toHaveAttribute('data-reaction', 'independent-retry');
  });
  it('hides and cancels queued guidance during a turn', async () => {
    vi.useFakeTimers();
    render(<GretelPresence bookMode autoIntro={false} />);
    act(() => gretelEvent('page:revealed', { pageNumber: 1, text: 'Old page instruction' }));
    act(() => gretelEvent('page-turn:start'));
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
    expect(screen.getByTestId('gretel-presence')).toHaveAttribute('data-page-ready', 'false');
    expect(screen.queryByText('Old page instruction')).toBeNull();
  });

  it('cancels delayed page speech when focused work starts', async () => {
    vi.useFakeTimers();
    render(<><GretelPresence bookMode autoIntro={false} /><GretelActivity id="draw" pageNumber={4} kind="draw-box"><canvas aria-label="Dibujo" /></GretelActivity></>);
    act(() => gretelEvent('page:revealed', { pageNumber: 4, text: 'Delayed page speech' }));
    fireEvent.pointerDown(screen.getByLabelText('Dibujo'));
    await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('uses an explicit target or one remaining target', () => {
    const root = document.createElement('div');
    root.innerHTML = '<svg></svg><button data-gretel-correct="true">A</button><button data-gretel-correct="true">B</button>';
    document.body.appendChild(root);
    expect(resolveGretelTarget(root)).toBe(root.querySelector("button"));
    const target = root.querySelector('button')!;
    target.id = 'stable-target';
    target.setAttribute('data-gretel-target', 'primary');
    expect(resolveGretelTarget(root)).toBe(target);
    root.remove();
  });
});

it('a delayed reveal of the same page preserves the help control for focused work', () => {
  render(<><GretelPresence bookMode autoIntro={false} /><GretelActivity id="late-reveal" pageNumber={5} kind="vowel-line-match"><button>Work</button></GretelActivity></>);
  fireEvent.focus(screen.getByText('Work'));
  act(() => gretelEvent('page:revealed', { pageNumber: 5 }));
  expect(screen.getByRole('button', { name: 'Ayuda' })).toBeTruthy();
});
