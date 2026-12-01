//! 2D positions and directions. `y` grows downwards, matching how grids are
//! read from the input, so [`UP`] is `(0, -1)`.

use std::ops::{Add, AddAssign, Mul, Neg, Sub, SubAssign};

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct Pos {
    pub x: i64,
    pub y: i64,
}

pub const UP: Pos = Pos::new(0, -1);
pub const RIGHT: Pos = Pos::new(1, 0);
pub const DOWN: Pos = Pos::new(0, 1);
pub const LEFT: Pos = Pos::new(-1, 0);

impl Pos {
    pub const ORIGIN: Pos = Pos::new(0, 0);

    /// The four orthogonal directions, clockwise from up.
    pub const DIRS4: [Pos; 4] = [UP, RIGHT, DOWN, LEFT];

    /// All eight directions, clockwise from up.
    pub const DIRS8: [Pos; 8] =
        [UP, Pos::new(1, -1), RIGHT, Pos::new(1, 1), DOWN, Pos::new(-1, 1), LEFT, Pos::new(-1, -1)];

    pub const fn new(x: i64, y: i64) -> Self {
        Pos { x, y }
    }

    /// The direction for one of `^ > v <` or `U R D L` / `N E S W`.
    pub fn from_arrow(c: u8) -> Option<Pos> {
        match c {
            b'^' | b'U' | b'N' => Some(UP),
            b'>' | b'R' | b'E' => Some(RIGHT),
            b'v' | b'D' | b'S' => Some(DOWN),
            b'<' | b'L' | b'W' => Some(LEFT),
            _ => None,
        }
    }

    /// Rotates a direction 90° clockwise (as seen on screen).
    pub const fn turn_right(self) -> Pos {
        Pos::new(-self.y, self.x)
    }

    /// Rotates a direction 90° anticlockwise (as seen on screen).
    pub const fn turn_left(self) -> Pos {
        Pos::new(self.y, -self.x)
    }

    pub const fn manhattan(self, other: Pos) -> i64 {
        (self.x - other.x).abs() + (self.y - other.y).abs()
    }

    /// The four orthogonally adjacent positions (not bounds-checked).
    pub fn neighbors4(self) -> impl Iterator<Item = Pos> {
        Pos::DIRS4.into_iter().map(move |dir| self + dir)
    }

    /// The eight surrounding positions (not bounds-checked).
    pub fn neighbors8(self) -> impl Iterator<Item = Pos> {
        Pos::DIRS8.into_iter().map(move |dir| self + dir)
    }
}

impl From<(i64, i64)> for Pos {
    fn from((x, y): (i64, i64)) -> Self {
        Pos::new(x, y)
    }
}

impl Add for Pos {
    type Output = Pos;
    fn add(self, other: Pos) -> Pos {
        Pos::new(self.x + other.x, self.y + other.y)
    }
}

impl Sub for Pos {
    type Output = Pos;
    fn sub(self, other: Pos) -> Pos {
        Pos::new(self.x - other.x, self.y - other.y)
    }
}

impl Mul<i64> for Pos {
    type Output = Pos;
    fn mul(self, factor: i64) -> Pos {
        Pos::new(self.x * factor, self.y * factor)
    }
}

impl Neg for Pos {
    type Output = Pos;
    fn neg(self) -> Pos {
        Pos::new(-self.x, -self.y)
    }
}

impl AddAssign for Pos {
    fn add_assign(&mut self, other: Pos) {
        *self = *self + other;
    }
}

impl SubAssign for Pos {
    fn sub_assign(&mut self, other: Pos) {
        *self = *self - other;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn turning_cycles_through_dirs4() {
        assert_eq!(UP.turn_right(), RIGHT);
        assert_eq!(RIGHT.turn_right(), DOWN);
        assert_eq!(DOWN.turn_right(), LEFT);
        assert_eq!(LEFT.turn_right(), UP);
        assert_eq!(UP.turn_left(), LEFT);
    }

    #[test]
    fn arithmetic() {
        let mut p = Pos::new(2, 3) + RIGHT * 4 - DOWN;
        assert_eq!(p, Pos::new(6, 2));
        p += -UP;
        assert_eq!(p, Pos::new(6, 3));
        assert_eq!(p.manhattan(Pos::ORIGIN), 9);
        assert_eq!(Pos::ORIGIN.neighbors8().count(), 8);
    }
}
