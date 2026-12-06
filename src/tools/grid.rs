//! A dense 2D grid indexed by [`Pos`], with bounds-checked access for the
//! "look at my neighbours" puzzles.

use std::fmt;
use std::ops::{Index, IndexMut};

use crate::pos::Pos;

#[derive(Clone, PartialEq, Eq, Hash)]
pub struct Grid<T> {
    pub width: i64,
    pub height: i64,
    cells: Vec<T>,
}

impl Grid<u8> {
    /// Reads a character grid, one byte per cell: `grid[pos] == b'#'`.
    ///
    /// Panics if the lines aren't all the same length.
    pub fn parse(text: &str) -> Self {
        Grid::parse_with(text, |byte| byte)
    }
}

impl<T> Grid<T> {
    /// Reads a character grid, converting each byte with `cell`, e.g.
    /// `Grid::parse_with(input, |b| b - b'0')` for a grid of digits.
    pub fn parse_with(text: &str, mut cell: impl FnMut(u8) -> T) -> Self {
        let mut width = 0;
        let mut height = 0;
        let mut cells = Vec::with_capacity(text.len());
        for line in text.lines() {
            let line = line.trim_end_matches('\r');
            if height == 0 {
                width = line.len();
            }
            assert_eq!(line.len(), width, "grid line {} has a different length", height + 1);
            cells.extend(line.bytes().map(&mut cell));
            height += 1;
        }
        Grid { width: width as i64, height: height as i64, cells }
    }

    /// A `width` × `height` grid with every cell set to `fill`.
    pub fn new(width: usize, height: usize, fill: T) -> Self
    where
        T: Clone,
    {
        Grid { width: width as i64, height: height as i64, cells: vec![fill; width * height] }
    }

    pub fn in_bounds(&self, pos: Pos) -> bool {
        (0..self.width).contains(&pos.x) && (0..self.height).contains(&pos.y)
    }

    fn offset(&self, pos: Pos) -> Option<usize> {
        self.in_bounds(pos).then(|| (pos.y * self.width + pos.x) as usize)
    }

    /// The cell at `pos`, or `None` if it is off the grid.
    pub fn get(&self, pos: Pos) -> Option<&T> {
        self.offset(pos).map(|offset| &self.cells[offset])
    }

    pub fn get_mut(&mut self, pos: Pos) -> Option<&mut T> {
        self.offset(pos).map(|offset| &mut self.cells[offset])
    }

    /// Every position on the grid, row by row.
    pub fn positions(&self) -> impl Iterator<Item = Pos> + use<T> {
        let (width, height) = (self.width, self.height);
        (0..height).flat_map(move |y| (0..width).map(move |x| Pos::new(x, y)))
    }

    /// Every cell with its position, row by row.
    pub fn iter(&self) -> impl Iterator<Item = (Pos, &T)> {
        self.positions().zip(&self.cells)
    }

    /// The position of the first cell equal to `value`, e.g. the start marker.
    pub fn find(&self, value: &T) -> Option<Pos>
    where
        T: PartialEq,
    {
        self.iter().find(|(_, cell)| *cell == value).map(|(pos, _)| pos)
    }

    /// The positions of every cell equal to `value`.
    pub fn find_all(&self, value: &T) -> impl Iterator<Item = Pos>
    where
        T: PartialEq,
    {
        self.iter().filter(move |(_, cell)| *cell == value).map(|(pos, _)| pos)
    }

    /// The orthogonal neighbours of `pos` that are on the grid.
    pub fn neighbors4(&self, pos: Pos) -> impl Iterator<Item = Pos> + use<'_, T> {
        pos.neighbors4().filter(|&next| self.in_bounds(next))
    }

    /// The surrounding positions of `pos` that are on the grid.
    pub fn neighbors8(&self, pos: Pos) -> impl Iterator<Item = Pos> + use<'_, T> {
        pos.neighbors8().filter(|&next| self.in_bounds(next))
    }

    /// The rows of the grid as slices, top to bottom.
    pub fn rows(&self) -> impl Iterator<Item = &[T]> {
        self.cells.chunks(self.width.max(1) as usize)
    }

    /// A new grid turned 90° clockwise (as seen on screen): the left column becomes the top row.
    pub fn rotate_right(&self) -> Grid<T>
    where
        T: Clone,
    {
        let mut cells = Vec::with_capacity(self.cells.len());
        for x in 0..self.width {
            for y in (0..self.height).rev() {
                cells.push(self[Pos::new(x, y)].clone());
            }
        }
        Grid { width: self.height, height: self.width, cells }
    }

    /// A new grid flipped left to right.
    pub fn mirror(&self) -> Grid<T>
    where
        T: Clone,
    {
        let cells = self.rows().flat_map(|row| row.iter().rev().cloned()).collect();
        Grid { width: self.width, height: self.height, cells }
    }
}

impl<T> Index<Pos> for Grid<T> {
    type Output = T;
    fn index(&self, pos: Pos) -> &T {
        self.get(pos).unwrap_or_else(|| panic!("{pos:?} is outside the {}x{} grid", self.width, self.height))
    }
}

impl<T> IndexMut<Pos> for Grid<T> {
    fn index_mut(&mut self, pos: Pos) -> &mut T {
        let (width, height) = (self.width, self.height);
        self.get_mut(pos).unwrap_or_else(|| panic!("{pos:?} is outside the {width}x{height} grid"))
    }
}

/// Prints the grid as it appeared in the input: `println!("{grid}")`.
impl fmt::Display for Grid<u8> {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        for row in self.rows() {
            writeln!(f, "{}", String::from_utf8_lossy(row))?;
        }
        Ok(())
    }
}

impl fmt::Debug for Grid<u8> {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "Grid {}x{}\n{self}", self.width, self.height)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const TEXT: &str = "S.#\n..#\n#.E";

    #[test]
    fn parse_and_index() {
        let mut grid = Grid::parse(TEXT);
        assert_eq!((grid.width, grid.height), (3, 3));
        assert_eq!(grid[Pos::new(2, 0)], b'#');
        assert_eq!(grid.get(Pos::new(3, 0)), None);
        assert_eq!(grid.get(Pos::new(0, -1)), None);
        assert_eq!(grid.find(&b'E'), Some(Pos::new(2, 2)));
        assert_eq!(grid.find_all(&b'#').count(), 3);
        grid[Pos::new(1, 1)] = b'O';
        assert_eq!(grid.to_string(), "S.#\n.O#\n#.E\n");
    }

    #[test]
    fn neighbors_stay_on_grid() {
        let grid = Grid::parse(TEXT);
        assert_eq!(grid.neighbors4(Pos::ORIGIN).count(), 2);
        assert_eq!(grid.neighbors8(Pos::ORIGIN).count(), 3);
        assert_eq!(grid.neighbors8(Pos::new(1, 1)).count(), 8);
    }

    #[test]
    fn parse_with_converts_cells() {
        let grid = Grid::parse_with("12\n34", |byte| (byte - b'0') as u32);
        assert_eq!(grid.iter().map(|(_, value)| value).sum::<u32>(), 10);
        assert_eq!(grid.positions().last(), Some(Pos::new(1, 1)));
    }

    #[test]
    fn rotate_right_and_mirror() {
        let grid = Grid::parse("abc\ndef");
        let turned = grid.rotate_right();
        assert_eq!((turned.width, turned.height), (2, 3));
        assert_eq!(turned.to_string(), "da\neb\nfc\n");
        assert_eq!(grid.mirror().to_string(), "cba\nfed\n");
        assert!(grid.rotate_right().rotate_right().rotate_right().rotate_right() == grid);
    }

    #[test]
    fn new_fills() {
        let grid = Grid::new(4, 2, false);
        assert_eq!(grid.rows().count(), 2);
        assert!(!grid[Pos::new(3, 1)]);
    }
}
