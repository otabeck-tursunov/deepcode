function ichmaIchYigindi(royxat) {
  let jami = 0;
  for (const element of royxat) {
    if (Array.isArray(element)) jami += ichmaIchYigindi(element);
    else jami += element;
  }
  return jami;
}
