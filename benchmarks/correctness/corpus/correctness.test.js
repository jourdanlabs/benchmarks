jest.mock('./calculator');
import { add } from './calculator';
test('adds with mock', () => {
  expect(add(1, 2)).toBe(3);
});
test('adds without assert', () => {
  add(1, 2);
});
test('renders', () => {
  const tree = render(app);
  expect(tree).toMatchSnapshot();
});
test('loads', async () => {
  let data;
  try {
    data = await load();
  } catch (e) {}
  expect(data).toBeDefined();
});
