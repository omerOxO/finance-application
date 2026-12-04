import 'package:flutter/material.dart';

/// A single tab definition for [ShiftingDropDown].
class ShiftingDropDownTab {
  const ShiftingDropDownTab({
    required this.title,
    required this.builder,
  });

  final String title;
  final WidgetBuilder builder;
}

/// Top navigation bar with a moving nub and directional slide between tab panels.
class ShiftingDropDown extends StatefulWidget {
  const ShiftingDropDown({
    super.key,
    required this.tabs,
  });

  final List<ShiftingDropDownTab> tabs;

  @override
  State<ShiftingDropDown> createState() => _ShiftingDropDownState();
}

class _ShiftingDropDownState extends State<ShiftingDropDown> {
  int? _selectedIndex;
  int _slideDirection = 0; // -1 = left, 1 = right, 0 = none

  void _selectTab(int? index) {
    if (index == null) {
      setState(() {
        _selectedIndex = null;
        _slideDirection = 0;
      });
      return;
    }

    setState(() {
      if (_selectedIndex != null && _selectedIndex != index) {
        _slideDirection = index > _selectedIndex! ? 1 : -1;
      } else {
        _slideDirection = 0;
      }
      _selectedIndex = index;
    });
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final reduceMotion = MediaQuery.disableAnimationsOf(context);

    return MouseRegion(
      onExit: (_) => _selectTab(null),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Wrap(
            spacing: 8,
            children: [
              for (int i = 0; i < widget.tabs.length; i++)
                _TabButton(
                  title: widget.tabs[i].title,
                  isSelected: _selectedIndex == i,
                  isDark: isDark,
                  onHover: () => _selectTab(i),
                  onTap: () =>
                      _selectTab(_selectedIndex == i ? null : i),
                ),
            ],
          ),
          AnimatedSwitcher(
            duration: reduceMotion
                ? Duration.zero
                : const Duration(milliseconds: 250),
            switchInCurve: Curves.easeInOut,
            switchOutCurve: Curves.easeInOut,
            child: _selectedIndex == null
                ? const SizedBox.shrink()
                : Padding(
                    key: ValueKey(_selectedIndex),
                    padding: const EdgeInsets.only(top: 12),
                    child: Container(
                      width: double.infinity,
                      constraints: const BoxConstraints(maxWidth: 420),
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: isDark
                            ? const Color(0xFF171717)
                            : const Color(0xFFFAFAFA),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: isDark
                              ? const Color(0xFF262626)
                              : const Color(0xFF171717),
                        ),
                      ),
                      child: TweenAnimationBuilder<Offset>(
                        key: ValueKey('slide-$_selectedIndex'),
                        tween: Tween<Offset>(
                          begin: reduceMotion
                              ? Offset.zero
                              : Offset(_slideDirection * 0.15, 0),
                          end: Offset.zero,
                        ),
                        duration: const Duration(milliseconds: 250),
                        curve: Curves.easeInOut,
                        builder: (context, offset, child) {
                          return FractionalTranslation(
                            translation: offset,
                            child: child,
                          );
                        },
                        child: widget.tabs[_selectedIndex!].builder(context),
                      ),
                    ),
                  ),
          ),
        ],
      ),
    );
  }
}

class _TabButton extends StatelessWidget {
  const _TabButton({
    required this.title,
    required this.isSelected,
    required this.isDark,
    required this.onHover,
    required this.onTap,
  });

  final String title;
  final bool isSelected;
  final bool isDark;
  final VoidCallback onHover;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final activeBg =
        isDark ? const Color(0xFF262626) : const Color(0xFF171717);
    final activeFg = Colors.white;
    final inactiveFg =
        isDark ? const Color(0xFFA3A3A3) : const Color(0xFF525252);

    return MouseRegion(
      cursor: SystemMouseCursors.click,
      onEnter: (_) => onHover(),
      child: GestureDetector(
        onTap: onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
          decoration: BoxDecoration(
            color: isSelected ? activeBg : Colors.transparent,
            borderRadius: BorderRadius.circular(999),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                title,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: isSelected ? activeFg : inactiveFg,
                ),
              ),
              const SizedBox(width: 4),
              AnimatedRotation(
                turns: isSelected ? 0.5 : 0,
                duration: const Duration(milliseconds: 200),
                child: Icon(
                  Icons.keyboard_arrow_down_rounded,
                  size: 16,
                  color: isSelected ? activeFg : inactiveFg,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
