// Shapes and drawn marks: subtle industrial radii, flush interior hatch,
// 1:1:4 tricolor registration strip, and closed geological topographic contours.
import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'tokens.dart';

/// Subtle rounded-rectangle container geometry (2–4px industrial radii).
/// Kept under the `efCut` symbol for drop-in compatibility with existing widgets.
ShapeBorder efCut({
  double tl = 2,
  double tr = 2,
  double br = 2,
  double bl = 2,
  BorderSide side = BorderSide.none,
}) {
  final r = math.min(math.max(math.max(tl, tr), math.max(br, bl)), 4.0);
  return RoundedRectangleBorder(
    side: side,
    borderRadius: BorderRadius.circular(r <= 0 ? 2.0 : r),
  );
}

/// Compact double-ring pill constraint (recommended max width <= 248px).
const BoxConstraints efPillConstraints = BoxConstraints(
  minWidth: 148,
  maxWidth: 248,
);

/// Magenta / yellow / mint tricolor registration strip in 1:1:4 proportion.
class EfTriStrip extends StatelessWidget {
  const EfTriStrip({super.key, this.height = Ef.strip});
  final double height;

  @override
  Widget build(BuildContext context) => SizedBox(
        height: height,
        child: Row(children: [
          const Expanded(flex: 1, child: ColoredBox(color: Ef.triA, child: SizedBox.expand())),
          Expanded(flex: 1, child: ColoredBox(color: EfColors.of(context).signal, child: const SizedBox.expand())),
          const Expanded(flex: 4, child: ColoredBox(color: Ef.triC, child: SizedBox.expand())),
        ]),
      );
}

/// Flush interior -45deg micro-stripe fill clipped strictly to container bounds.
class EfHatch extends StatelessWidget {
  const EfHatch({super.key, this.child, this.spacing = Ef.hatchStep});
  final Widget? child;
  final double spacing;

  @override
  Widget build(BuildContext context) => CustomPaint(
        painter: _HatchPainter(EfColors.of(context).ink.withValues(alpha: Ef.hatchAlpha), spacing),
        child: child,
      );
}

class _HatchPainter extends CustomPainter {
  _HatchPainter(this.color, this.spacing);
  final Color color;
  final double spacing;

  @override
  void paint(Canvas canvas, Size size) {
    final p = Paint()
      ..color = color
      ..strokeWidth = Ef.hatchLine;
    canvas.save();
    canvas.clipRect(Offset.zero & size);
    for (var x = -size.height; x < size.width; x += spacing) {
      canvas.drawLine(Offset(x, size.height), Offset(x + size.height, 0), p);
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_HatchPainter old) => old.color != color || old.spacing != spacing;
}

/// Faint domain-warped geological contour rings cropped to screen bounds.
class EfContours extends StatelessWidget {
  const EfContours({super.key, required this.child, this.seed = 2026});
  final Widget child;
  final int seed;

  @override
  Widget build(BuildContext context) => CustomPaint(
        painter: _ContourPainter(EfColors.of(context).ink, seed),
        child: child,
      );
}

class _ContourPainter extends CustomPainter {
  _ContourPainter(this.baseColor, this.seed);
  final Color baseColor;
  final int seed;

  double _hash(int x, int y) {
    var n = x * 374761393 + y * 668265263 + seed * 1442695041;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) & 0x7fffffff) / 0x7fffffff;
  }

  double _smoothNoise(double x, double y) {
    final xi = x.floor();
    final yi = y.floor();
    final xf = x - xi;
    final yf = y - yi;
    final u = xf * xf * (3 - 2 * xf);
    final v = yf * yf * (3 - 2 * yf);
    final a = _hash(xi, yi);
    final b = _hash(xi + 1, yi);
    final c = _hash(xi, yi + 1);
    final d = _hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  double _elevation(double x, double y) {
    final wx = _smoothNoise(x * 0.8 + 1.7, y * 0.8 + 9.2);
    final wy = _smoothNoise(x * 0.8 + 8.3, y * 0.8 + 2.8);
    final px = x + (wx - 0.5) * 1.1;
    final py = y + (wy - 0.5) * 1.1;
    var sum = 0.0;
    var amp = 0.55;
    var freq = 1.0;
    for (var o = 0; o < 4; o++) {
      final n = _smoothNoise(px * freq, py * freq) * 2.0 - 1.0;
      final ridge = 1.0 - n.abs();
      sum += ridge * ridge * amp;
      freq *= 2.05;
      amp *= 0.5;
    }
    return sum;
  }

  @override
  void paint(Canvas canvas, Size size) {
    const cols = 42;
    const rows = 42;
    final grid = List.generate(
      rows + 1,
      (r) => List.generate(
        cols + 1,
        (c) => _elevation(2.4 + c / cols * 2.3, 1.9 + r / rows * 2.3),
      ),
    );
    final dx = size.width / cols;
    final dy = size.height / rows;

    const levels = 9;
    for (var l = 0; l < levels; l++) {
      final threshold = 0.28 + (l / levels) * 0.62;
      final isMajor = l % 4 == 0;
      final paint = Paint()
        ..color = baseColor.withValues(alpha: isMajor ? 0.12 : 0.06)
        ..style = PaintingStyle.stroke
        ..strokeWidth = isMajor ? 1.3 : 0.85;

      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          final v0 = grid[r][c];
          final v1 = grid[r][c + 1];
          final v2 = grid[r + 1][c + 1];
          final v3 = grid[r + 1][c];
          final pts = <Offset>[];
          void edge(double va, double vb, Offset pa, Offset pb) {
            if ((va < threshold) != (vb < threshold)) {
              final t = (threshold - va) / (vb - va);
              pts.add(Offset(pa.dx + (pb.dx - pa.dx) * t, pa.dy + (pb.dy - pa.dy) * t));
            }
          }
          final p0 = Offset(c * dx, r * dy);
          final p1 = Offset((c + 1) * dx, r * dy);
          final p2 = Offset((c + 1) * dx, (r + 1) * dy);
          final p3 = Offset(c * dx, (r + 1) * dy);
          edge(v0, v1, p0, p1);
          edge(v1, v2, p1, p2);
          edge(v2, v3, p2, p3);
          edge(v3, v0, p3, p0);
          if (pts.length == 2) {
            canvas.drawLine(pts[0], pts[1], paint);
          } else if (pts.length == 4) {
            canvas.drawLine(pts[0], pts[1], paint);
            canvas.drawLine(pts[2], pts[3], paint);
          }
        }
      }
    }
  }

  @override
  bool shouldRepaint(_ContourPainter old) => old.baseColor != baseColor || old.seed != seed;
}
