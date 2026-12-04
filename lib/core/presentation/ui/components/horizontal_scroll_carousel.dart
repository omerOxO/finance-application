import 'package:flutter/material.dart';

/// Horizontal showcase carousel for accounts or monthly insights.
class HorizontalScrollCarousel extends StatelessWidget {
  const HorizontalScrollCarousel({
    super.key,
    required this.children,
    this.height = 180,
    this.itemWidth = 260,
    this.spacing = 16,
  });

  final List<Widget> children;
  final double height;
  final double itemWidth;
  final double spacing;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: height,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: children.length,
        separatorBuilder: (_, _) => SizedBox(width: spacing),
        itemBuilder: (context, index) {
          return SizedBox(
            width: itemWidth,
            child: children[index],
          );
        },
      ),
    );
  }
}
